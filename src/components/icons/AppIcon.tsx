import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/design-system';

export type AppIconName =
  | 'pin'
  | 'search'
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'star'
  | 'home'
  | 'orders'
  | 'cart'
  | 'profile'
  | 'notification'
  | 'menu'
  | 'moreVertical'
  | 'cash'
  | 'check'
  | 'phone'
  | 'mail'
  | 'calendar'
  | 'tag'
  | 'settings'
  | 'logout'
  | 'chat'
  | 'scooter'
  | 'pencil'
  | 'headset'
  | 'close'
  | 'refresh'
  | 'heart'
  | 'trash'
  | 'briefcase'
  | 'question'
  | 'copy'
  | 'crosshair'
  | 'clock';

interface AppIconProps {
  name: AppIconName;
  color: string;
  size?: number;
}

export function AppIcon({ name, color, size = 24 }: AppIconProps) {
  switch (name) {
    case 'pin':
      return <PinIcon color={color} size={size} />;
    case 'search':
      return <SearchIcon color={color} size={size} />;
    case 'chevronDown':
      return <ChevronDownIcon color={color} size={size} />;
    case 'chevronLeft':
      return <ChevronLeftIcon color={color} size={size} />;
    case 'chevronRight':
      return <ChevronRightIcon color={color} size={size} />;
    case 'star':
      return <StarIcon color={color} size={size} />;
    case 'home':
      return <HomeIcon color={color} size={size} />;
    case 'orders':
      return <OrdersIcon color={color} size={size} />;
    case 'cart':
      return <CartIcon color={color} size={size} />;
    case 'profile':
      return <ProfileIcon color={color} size={size} />;
    case 'notification':
      return <NotificationIcon color={color} size={size} />;
    case 'menu':
      return <MenuIcon color={color} size={size} />;
    case 'moreVertical':
      return <MoreVerticalIcon color={color} size={size} />;
    case 'cash':
      return <CashIcon color={color} size={size} />;
    case 'check':
      return <CheckIcon color={color} size={size} />;
    case 'phone':
      return <PhoneIcon color={color} size={size} />;
    case 'mail':
      return <MailIcon color={color} size={size} />;
    case 'calendar':
      return <CalendarIcon color={color} size={size} />;
    case 'tag':
      return <TagIcon color={color} size={size} />;
    case 'settings':
      return <SettingsIcon color={color} size={size} />;
    case 'logout':
      return <LogoutIcon color={color} size={size} />;
    case 'chat':
      return <ChatIcon color={color} size={size} />;
    case 'scooter':
      return <ScooterIcon color={color} size={size} />;
    case 'pencil':
      return <PencilIcon color={color} size={size} />;
    case 'headset':
      return <HeadsetIcon color={color} size={size} />;
    case 'close':
      return <CloseIcon color={color} size={size} />;
    case 'refresh':
      return <RefreshIcon color={color} size={size} />;
    case 'heart':
      return <HeartIcon color={color} size={size} />;
    case 'trash':
      return <TrashIcon color={color} size={size} />;
    case 'briefcase':
      return <BriefcaseIcon color={color} size={size} />;
    case 'question':
      return <QuestionIcon color={color} size={size} />;
    case 'copy':
      return <CopyIcon color={color} size={size} />;
    case 'crosshair':
      return <CrosshairIcon color={color} size={size} />;
    case 'clock':
      return <ClockIcon color={color} size={size} />;
  }
}

function PinIcon({ color, size }: { color: string; size: number }) {
  const head = size * 0.58;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: head,
          height: head,
          borderRadius: head / 2,
          backgroundColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: head * 0.34,
            height: head * 0.34,
            borderRadius: head,
            backgroundColor: colors.surface,
          }}
        />
      </View>
      <View
        style={{
          width: 0,
          height: 0,
          marginTop: -size * 0.06,
          borderLeftWidth: size * 0.16,
          borderRightWidth: size * 0.16,
          borderTopWidth: size * 0.28,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: color,
        }}
      />
    </View>
  );
}

function SearchIcon({ color, size }: { color: string; size: number }) {
  const lens = size * 0.58;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: lens,
          height: lens,
          borderRadius: lens / 2,
          borderWidth: 2,
          borderColor: color,
          marginRight: size * 0.1,
          marginBottom: size * 0.1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.3,
          height: 2,
          backgroundColor: color,
          borderRadius: 1,
          right: size * 0.12,
          bottom: size * 0.2,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

function ChevronDownIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.42,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginTop: -size * 0.12,
        }}
      />
    </View>
  );
}

function ChevronLeftIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.42,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginLeft: size * 0.08,
        }}
      />
    </View>
  );
}

function ChevronRightIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.42,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '-45deg' }],
          marginRight: size * 0.08,
        }}
      />
    </View>
  );
}

function StarIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ color, fontSize: size * 0.9, lineHeight: size }}>
        ★
      </Text>
    </View>
  );
}

function HomeIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: size * 0.34,
          borderRightWidth: size * 0.34,
          borderBottomWidth: size * 0.28,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: color,
        }}
      />
      <View
        style={{
          width: size * 0.5,
          height: size * 0.38,
          borderWidth: 2,
          borderTopWidth: 0,
          borderColor: color,
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
        }}
      />
    </View>
  );
}

function OrdersIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.56,
          height: size * 0.64,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: size * 0.1,
            left: size * 0.08,
            right: size * 0.08,
            height: 2,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: size * 0.22,
            left: size * 0.08,
            right: size * 0.08,
            height: 2,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function CartIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.56,
          height: size * 0.4,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
          marginTop: size * 0.1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: size * 0.12,
          width: size * 0.36,
          height: size * 0.2,
          borderWidth: 2,
          borderBottomWidth: 0,
          borderColor: color,
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
        }}
      />
    </View>
  );
}

function ProfileIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.32,
          height: size * 0.32,
          borderRadius: size,
          backgroundColor: color,
          marginBottom: 2,
        }}
      />
      <View
        style={{
          width: size * 0.56,
          height: size * 0.28,
          borderTopLeftRadius: size,
          borderTopRightRadius: size,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function NotificationIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.52,
          height: size * 0.58,
          borderWidth: 2,
          borderColor: color,
          borderTopLeftRadius: size * 0.26,
          borderTopRightRadius: size * 0.26,
          borderBottomWidth: 0,
        }}
      />
      <View
        style={{
          width: size * 0.22,
          height: size * 0.1,
          borderBottomLeftRadius: size,
          borderBottomRightRadius: size,
          backgroundColor: color,
          marginTop: -1,
        }}
      />
    </View>
  );
}

function MenuIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size, gap: 3 }]}>
      {[0, 1, 2].map(index => (
        <View
          key={index}
          style={{
            width: size * 0.55,
            height: 2,
            borderRadius: 1,
            backgroundColor: color,
          }}
        />
      ))}
    </View>
  );
}

function MoreVerticalIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size, gap: 3 }]}>
      {[0, 1, 2].map(index => (
        <View
          key={index}
          style={{
            width: 3,
            height: 3,
            borderRadius: 2,
            backgroundColor: color,
          }}
        />
      ))}
    </View>
  );
}

function CashIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.62,
          height: size * 0.42,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 4,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.16,
          height: size * 0.16,
          borderRadius: size,
          borderWidth: 1.5,
          borderColor: color,
        }}
      />
    </View>
  );
}

function CheckIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ color, fontSize: size * 0.72, fontWeight: '700', lineHeight: size }}>
        ✓
      </Text>
    </View>
  );
}

function PhoneIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.68,
          borderWidth: 2,
          borderColor: color,
          borderRadius: size * 0.12,
        }}
      />
    </View>
  );
}

function MailIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.7,
          height: size * 0.48,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.36,
          height: size * 0.36,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '-45deg' }],
          top: size * 0.18,
        }}
      />
    </View>
  );
}

function CalendarIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.62,
          height: size * 0.58,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
        }}
      >
        <View
          style={{
            marginTop: size * 0.12,
            height: 2,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function TagIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.5,
          height: size * 0.5,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

function SettingsIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.48,
          height: size * 0.48,
          borderRadius: size,
          borderWidth: 2,
          borderColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.18,
          height: size * 0.18,
          borderRadius: size,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function LogoutIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.56,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
          marginRight: size * 0.12,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: size * 0.1,
          width: size * 0.28,
          height: 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function ChatIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.62,
          height: size * 0.48,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 8,
        }}
      />
      <View
        style={{
          width: 0,
          height: 0,
          marginTop: -2,
          marginLeft: -size * 0.16,
          borderLeftWidth: size * 0.1,
          borderRightWidth: size * 0.1,
          borderTopWidth: size * 0.14,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: color,
        }}
      />
    </View>
  );
}

function ScooterIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.22,
          height: size * 0.22,
          borderRadius: size,
          borderWidth: 2,
          borderColor: color,
          position: 'absolute',
          left: size * 0.08,
          bottom: size * 0.12,
        }}
      />
      <View
        style={{
          width: size * 0.22,
          height: size * 0.22,
          borderRadius: size,
          borderWidth: 2,
          borderColor: color,
          position: 'absolute',
          right: size * 0.08,
          bottom: size * 0.12,
        }}
      />
      <View
        style={{
          width: size * 0.42,
          height: 2,
          backgroundColor: color,
          marginBottom: size * 0.08,
        }}
      />
    </View>
  );
}

function PencilIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.16,
          height: size * 0.55,
          backgroundColor: color,
          borderRadius: 2,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

function HeadsetIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.58,
          height: size * 0.36,
          borderWidth: 2,
          borderBottomWidth: 0,
          borderColor: color,
          borderTopLeftRadius: size,
          borderTopRightRadius: size,
        }}
      />
      <View
        style={{
          width: size * 0.7,
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <View
          style={{
            width: size * 0.16,
            height: size * 0.22,
            borderRadius: 3,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            width: size * 0.16,
            height: size * 0.22,
            borderRadius: 3,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function CloseIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ color, fontSize: size * 0.85, lineHeight: size, fontWeight: '700' }}>
        ×
      </Text>
    </View>
  );
}

function RefreshIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.55,
          height: size * 0.55,
          borderRadius: size,
          borderWidth: 2,
          borderColor: color,
          borderTopColor: 'transparent',
        }}
      />
    </View>
  );
}

function HeartIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ color, fontSize: size * 0.9, lineHeight: size }}>♥</Text>
    </View>
  );
}

function TrashIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.48,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 2,
          marginTop: size * 0.08,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: size * 0.12,
          width: size * 0.55,
          height: 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function BriefcaseIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.62,
          height: size * 0.42,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
          marginTop: size * 0.1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: size * 0.12,
          width: size * 0.28,
          height: size * 0.16,
          borderWidth: 2,
          borderBottomWidth: 0,
          borderColor: color,
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3,
        }}
      />
    </View>
  );
}

function QuestionIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ color, fontSize: size * 0.78, fontWeight: '700', lineHeight: size }}>
        ?
      </Text>
    </View>
  );
}

function CopyIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.42,
          height: size * 0.5,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 2,
          marginLeft: size * 0.08,
          marginTop: size * 0.08,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.42,
          height: size * 0.5,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 2,
          left: size * 0.18,
          top: size * 0.12,
          backgroundColor: colors.surface,
        }}
      />
    </View>
  );
}

function CrosshairIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.55,
          height: size * 0.55,
          borderRadius: size,
          borderWidth: 2,
          borderColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: 2,
          height: size * 0.7,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.7,
          height: 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function ClockIcon({ color, size }: { color: string; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.7,
          height: size * 0.7,
          borderRadius: size,
          borderWidth: 2,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: 2, height: size * 0.22, backgroundColor: color, marginBottom: -2 }} />
        <View
          style={{
            width: size * 0.18,
            height: 2,
            backgroundColor: color,
            marginLeft: size * 0.1,
            marginTop: -2,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
