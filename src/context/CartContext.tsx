import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { CartItem, ProductOffer, CatalogProduct, Florist, Order, DeliveryMethod, Address, TaxSettings } from '../types';
import { repository } from '../services/repository';
import { computeTax, orderTaxFields, DEFAULT_TAX_SETTINGS, TaxBreakdown } from '../utils/taxes';
import { useMarketplace } from './MarketplaceContext';

const DEFAULT_DELIVERY_FEE = 50;

/**
 * Costo de envío de una florería hacia una comunidad: la tarifa de su zona activa
 * para esa comunidad, o la tarifa por defecto si no tiene una zona específica.
 * Úsala en TODO lugar que muestre o calcule envíos, para que lo que ve el comprador
 * coincida con lo que se cobra en Stripe.
 */
export function getDeliveryFee(florist: Florist, communityId?: string): number {
  const zone = florist.deliveryZones.find((dz) => dz.communityId === communityId && dz.isActive);
  return zone ? zone.deliveryFee : DEFAULT_DELIVERY_FEE;
}

interface FloristOrderGroup {
  florist: Florist;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  tax: TaxBreakdown;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (offer: ProductOffer, product: CatalogProduct, florist: Florist, quantity?: number) => void;
  removeFromCart: (offerId: string) => void;
  updateQuantity: (offerId: string, quantity: number) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotal: number;
  groupedByFlorist: FloristOrderGroup[];
  isMultiFloristCart: boolean;
  /** Configuración de impuestos vigente (la define el administrador). */
  taxSettings: TaxSettings;
  createCheckoutOrders: (params: {
    buyerId: string;
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    deliveryMethod: DeliveryMethod;
    deliveryAddress?: Address;
    deliveryCommunityId: string;
    deliveryCommunityName: string;
    scheduledDate?: string;
    scheduledTimeWindow?: string;
    cardMessage?: string;
    specialNotes?: string;
  }) => Promise<Order[]>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'lunaria_cart_items_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { selectedCommunity } = useMarketplace();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [taxSettings, setTaxSettings] = useState<TaxSettings>(DEFAULT_TAX_SETTINGS);
  useEffect(() => {
    repository.getTaxSettings().then(setTaxSettings).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Error guardando carrito:', e);
    }
  }, [items]);

  const addToCart = (offer: ProductOffer, product: CatalogProduct, florist: Florist, quantity: number = 1) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.offerId === offer.id);
      if (existingIndex >= 0) {
        const currentQty = prev[existingIndex].quantity;
        const newQty = Math.min(offer.stock, currentQty + quantity);
        const updated = [...prev];
        updated[existingIndex] = {
          ...prev[existingIndex],
          quantity: newQty,
          offer,
        };
        return updated;
      } else {
        const validQty = Math.min(offer.stock, Math.max(1, quantity));
        return [...prev, { offerId: offer.id, offer, product, florist, quantity: validQty }];
      }
    });
  };

  const removeFromCart = (offerId: string) => {
    setItems((prev) => prev.filter((i) => i.offerId !== offerId));
  };

  const updateQuantity = (offerId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(offerId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.offerId === offerId) {
          const maxStock = item.offer.stock;
          return {
            ...item,
            quantity: Math.min(maxStock, quantity),
          };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItemsCount = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.offer.price * item.quantity, 0);
  }, [items]);

  // Agrupar items por florería para cumplir con la regla:
  // "Si el carrito contiene artículos de diferentes florerías, dividirlo en pedidos independientes por vendedor."
  const groupedByFlorist = useMemo(() => {
    const map = new Map<string, { florist: Florist; items: CartItem[] }>();

    for (const item of items) {
      const fId = item.florist.id;
      if (!map.has(fId)) {
        map.set(fId, { florist: item.florist, items: [] });
      }
      map.get(fId)!.items.push(item);
    }

    const groups: FloristOrderGroup[] = [];
    map.forEach((value) => {
      const groupSubtotal = value.items.reduce((acc, i) => acc + i.offer.price * i.quantity, 0);
      // Tarifa de envío de la florería hacia la comunidad seleccionada (misma regla que al crear el pedido)
      const fee = getDeliveryFee(value.florist, selectedCommunity?.id);
      const tax = computeTax(groupSubtotal, fee, taxSettings);
      groups.push({
        florist: value.florist,
        items: value.items,
        subtotal: groupSubtotal,
        deliveryFee: fee,
        total: tax.total,
        tax,
      });
    });

    return groups;
  }, [items, selectedCommunity, taxSettings]);

  const isMultiFloristCart = groupedByFlorist.length > 1;

  // Checkout generator: crea 1 pedido por cada florería involucrada
  const createCheckoutOrders = async (params: {
    buyerId: string;
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    deliveryMethod: DeliveryMethod;
    deliveryAddress?: Address;
    deliveryCommunityId: string;
    deliveryCommunityName: string;
    scheduledDate?: string;
    scheduledTimeWindow?: string;
    cardMessage?: string;
    specialNotes?: string;
  }): Promise<Order[]> => {
    const createdOrders: Order[] = [];

    // Se vuelve a leer la configuración: si el administrador la cambió mientras el comprador
    // estaba en el checkout, se actualiza la pantalla en lugar de cobrar un total distinto.
    const latestTax = await repository.getTaxSettings();
    const sameTax = (a: TaxSettings, b: TaxSettings) =>
      a.rate === b.rate && a.pricesIncludeTax === b.pricesIncludeTax &&
      a.applyToShipping === b.applyToShipping && a.taxName === b.taxName;
    if (!sameTax(latestTax, taxSettings)) {
      setTaxSettings(latestTax);
      throw new Error('La configuración de impuestos se actualizó. Revisa el nuevo total antes de pagar.');
    }

    for (const group of groupedByFlorist) {
      // Costo de entrega específico para la comunidad elegida
      const deliveryFee =
        params.deliveryMethod === 'delivery' ? getDeliveryFee(group.florist, params.deliveryCommunityId) : 0;
      const tax = computeTax(group.subtotal, deliveryFee, latestTax);
      const totalAmount = tax.total;

      const orderItems = group.items.map((cartItem) => ({
        id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        offerId: cartItem.offer.id,
        catalogProductId: cartItem.product.id,
        productTitle: cartItem.offer.title,
        unitPrice: cartItem.offer.price,
        quantity: cartItem.quantity,
        subtotal: cartItem.offer.price * cartItem.quantity,
        floristId: group.florist.id,
        floristName: group.florist.commercialName,
        productImage: cartItem.offer.images[0] || cartItem.product.defaultImageUrl,
      }));

      const created = await repository.createOrder({
        buyerId: params.buyerId,
        buyerName: params.buyerName,
        buyerPhone: params.buyerPhone,
        buyerEmail: params.buyerEmail,
        floristId: group.florist.id,
        floristName: group.florist.commercialName,
        floristPhone: group.florist.phone,
        floristWhatsapp: group.florist.whatsapp,
        items: orderItems,
        totalAmount,
        deliveryFee,
        deliveryMethod: params.deliveryMethod,
        deliveryAddress: params.deliveryAddress,
        deliveryCommunityId: params.deliveryCommunityId,
        deliveryCommunityName: params.deliveryCommunityName,
        scheduledDate: params.scheduledDate,
        scheduledTimeWindow: params.scheduledTimeWindow,
        cardMessage: params.cardMessage,
        specialNotes: params.specialNotes,
        status: 'awaiting_payment',
        paymentStatus: 'pending',
        whatsappMessageSent: false,
        ...orderTaxFields(tax),
      });

      createdOrders.push(created);
    }

    // Vaciar carrito tras confirmación exitosa
    clearCart();
    return createdOrders;
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItemsCount,
        subtotal,
        groupedByFlorist,
        isMultiFloristCart,
        taxSettings,
        createCheckoutOrders,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe ser utilizado dentro de un CartProvider');
  }
  return context;
};
