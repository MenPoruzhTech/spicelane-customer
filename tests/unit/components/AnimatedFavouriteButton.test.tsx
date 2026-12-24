import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { AnimatedFavouriteButton } from '@/features/favourites/components/AnimatedFavouriteButton';

describe('AnimatedFavouriteButton', () => {
  it('renders and responds to press', () => {
    const handleToggle = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <AnimatedFavouriteButton
          isFavourite={false}
          onToggle={handleToggle}
        />,
      );
    });

    const button = renderer!.root.findByProps({
      accessibilityRole: 'button',
    });
    expect(button.props.accessibilityLabel).toBe('Add to favourites');

    act(() => {
      button.props.onPress();
    });

    expect(handleToggle).toHaveBeenCalledTimes(1);
  });

  it('updates accessibility label when isFavourite changes', () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    act(() => {
      renderer = ReactTestRenderer.create(
        <AnimatedFavouriteButton
          isFavourite={true}
          onToggle={jest.fn()}
        />,
      );
    });

    const button = renderer!.root.findByProps({
      accessibilityRole: 'button',
    });
    expect(button.props.accessibilityLabel).toBe('Remove from favourites');
  });
});
