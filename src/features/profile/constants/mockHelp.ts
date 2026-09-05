export interface HelpFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MOCK_HELP_FAQS: HelpFaqItem[] = [
  {
    id: 'cancel',
    question: 'How can I cancel my order?',
    answer:
      'Open Orders, select your active order, and tap Cancel before the restaurant starts preparing. After that, contact support for help.',
  },
  {
    id: 'track',
    question: 'How can I track my order?',
    answer:
      'Go to the Orders tab to see live status and estimated arrival for your current delivery.',
  },
  {
    id: 'address',
    question: 'How can I change my delivery address?',
    answer:
      'You can update the address from Cart before placing the order. After placement, contact support if the rider has not picked up yet.',
  },
  {
    id: 'payment',
    question: 'What should I do if my payment fails?',
    answer:
      'Try another payment method or Cash on Delivery. If money was deducted, it is usually refunded automatically within a few days.',
  },
  {
    id: 'refund',
    question: 'How can I get a refund?',
    answer:
      'Request a refund from Help & Support with your Order ID. Eligible refunds are processed to the original payment method.',
  },
];

export const SUPPORT_PHONE = '+918000000000';
