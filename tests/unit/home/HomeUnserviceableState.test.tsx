import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { HomeUnserviceableState } from '@/features/home/components/HomeUnserviceableState';

describe('HomeUnserviceableState', () => {
  it('renders unserviceable screen with message, distance badge, and buttons', () => {
    const handleChangeLocation = jest.fn();
    const handleAddAddress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <HomeUnserviceableState
          distanceKm={200}
          maxDistanceKm={50}
          message="Sorry for the inconvenience. Your location is not within the delivery radius (50 km)."
          onChangeLocation={handleChangeLocation}
          onAddAddress={handleAddAddress}
        />,
      );
    });

    const textNodes = renderer!.root.findAllByType(Text);
    const texts = textNodes.map(t => t.props.children);

    expect(texts).toContain('Location Not Serviceable');
    expect(texts).toContain(
      'Sorry for the inconvenience. Your location is not within the delivery radius (50 km).',
    );
    expect(texts).toContain('Change Delivery Location');
    expect(texts).toContain('Add New Address');
  });

  it('triggers onChangeLocation on button press', () => {
    const handleChangeLocation = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <HomeUnserviceableState
          distanceKm={200}
          onChangeLocation={handleChangeLocation}
        />,
      );
    });

    const buttons = renderer!.root.findAllByProps({
      accessibilityRole: 'button',
    });
    expect(buttons.length).toBeGreaterThan(0);

    act(() => {
      buttons[0].props.onPress();
    });

    expect(handleChangeLocation).toHaveBeenCalledTimes(1);
  });
});
