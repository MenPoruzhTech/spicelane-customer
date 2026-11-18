import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { CartDeliveryAddress } from '@/features/cart/components/CartDeliveryAddress';
import { CartPaymentSummary } from '@/features/cart/components/CartPaymentSummary';
import type { CartCheckoutSummary } from '@/features/cart/types/cart';

describe('CartDeliveryAddress', () => {
  it('renders standard serviceable address correctly', () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <CartDeliveryAddress
          label="Home"
          address="123 Main St, Coimbatore"
          onChangePress={jest.fn()}
        />,
      );
    });

    const textNodes = renderer!.root.findAllByType(Text);
    const texts = textNodes.map(t => t.props.children);
    expect(texts).toContain('123 Main St, Coimbatore');
    expect(texts).not.toContain('Not Serviceable');
  });

  it('renders unserviceable state with badge and reason when isUnserviceable is true', () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <CartDeliveryAddress
          label="Work"
          address="456 Distant Rd, 200km away"
          isUnserviceable={true}
          unserviceableReason="Outside delivery radius (50 km)"
          onChangePress={jest.fn()}
        />,
      );
    });

    const textNodes = renderer!.root.findAllByType(Text);
    const texts = textNodes.map(t => t.props.children);
    expect(texts).toContain('Not Serviceable');
    expect(texts).toContain('Outside delivery radius (50 km)');
  });
});

describe('CartPaymentSummary', () => {
  const baseSummary: CartCheckoutSummary = {
    itemCount: 2,
    itemTotal: 300,
    discount: 50,
    deliveryFee: 40,
    taxes: 35,
    tip: 0,
    grandTotal: 325,
    finalTotal: 325,
    hasDeliveryAddress: true,
    isServiceable: true,
  };

  it('displays delivery fee when address is serviceable', () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <CartPaymentSummary summary={baseSummary} />,
      );
    });

    const textNodes = renderer!.root.findAllByType(Text);
    const texts = textNodes.map(t => t.props.children);
    expect(texts).toContain('₹40');
  });

  it('displays Outside delivery radius when unserviceable', () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <CartPaymentSummary
          summary={{ ...baseSummary, isServiceable: false }}
          isUnserviceable={true}
        />,
      );
    });

    const textNodes = renderer!.root.findAllByType(Text);
    const texts = textNodes.map(t => t.props.children);
    expect(texts).toContain('Outside delivery radius');
    expect(texts).not.toContain('₹40');
  });
});
