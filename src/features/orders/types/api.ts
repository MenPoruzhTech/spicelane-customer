/** Raw shapes from GET /customer/v1/orders* (Prisma JSON). */

export type ApiOrderStatus =
  | 'PLACED'
  | 'RESTAURANT_ACCEPTED'
  | 'PREPARING'
  | 'FOOD_READY'
  | 'PARTNER_ASSIGNED'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'RESTAURANT_REJECTED'
  | 'PAYMENT_FAILED'
  | 'CUSTOMER_CANCELLED'
  | 'RESTAURANT_CANCELLED'
  | 'PANEL_CANCELLED'
  | 'PARTNER_REJECTED'
  | 'DELIVERY_FAILED'
  | 'REFUNDED'
  | string;

export interface ApiOrderItem {
  id: string;
  itemName: string;
  variantName?: string | null;
  quantity: number;
  unitPrice: number | string;
  totalPrice: number | string;
  menuItemId?: string | null;
}

export interface ApiOrderRestaurant {
  id: string;
  name: string;
  logoUrl?: string | null;
  address?: string | null;
  city?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
}

export interface ApiOrderAddress {
  id?: string;
  label?: string;
  addressLine1?: string;
  addressLine2?: string | null;
  landmark?: string | null;
  city?: string;
  state?: string;
  postalCode?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
}

export interface ApiOrderStatusHistory {
  id: string;
  status: ApiOrderStatus;
  note?: string | null;
  createdAt: string;
}

export type ApiPaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | string;

export interface ApiOrderListItem {
  id: string;
  orderNumber: string;
  status: ApiOrderStatus;
  paymentMethod?: string | null;
  paymentStatus?: ApiPaymentStatus | null;
  totalAmount: number | string;
  placedAt?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
  restaurant?: ApiOrderRestaurant | null;
  items?: ApiOrderItem[];
}

export interface ApiOrderReview {
  id: string;
  foodRating: number;
  deliveryRating: number;
  comment?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiOrderPayment {
  id?: string;
  status?: ApiPaymentStatus | null;
  amount?: number | string | null;
  method?: string | null;
}

export interface ApiOrderDetail extends ApiOrderListItem {
  subtotal?: number | string;
  deliveryFee?: number | string;
  discount?: number | string;
  tax?: number | string;
  specialInstructions?: string | null;
  statusHistory?: ApiOrderStatusHistory[];
  address?: ApiOrderAddress | null;
  tip?: number;
  reviews?: ApiOrderReview[];
  payment?: ApiOrderPayment | null;
  customerCancelReason?: string | null;
  cancelledAt?: string | null;
}

export interface ApiOrderTimelinePayload {
  orderId: string;
  status: ApiOrderStatus;
  timeline: ApiOrderStatusHistory[];
}
