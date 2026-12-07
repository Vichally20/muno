import React from 'react';
import { View } from 'react-native';
import QR from 'react-native-qrcode-svg';
import { colors } from '../theme';
import type { Ticket } from '../data/user';

/**
 * What a gate scanner reads off a ticket. Today it's the order and ticket ids;
 * when the backend exists, swap this for the signed code it issues per ticket,
 * so a screenshot of one ticket can't be reused or forged.
 */
export const ticketPayload = (t: Pick<Ticket, 'id' | 'order' | 'eventId' | 'qty'>) =>
  `MUNO1|${t.order}|${t.id}|${t.eventId}|${t.qty}`;

/** A real, scannable QR code. `value` is the text it encodes. */
export function QRCode({ value, size = 180, label = 'Ticket QR code' }: { value: string; size?: number; label?: string }) {
  return (
    <View accessibilityRole="image" accessibilityLabel={label}>
      {/* Error correction M survives a scuffed or dimmed screen; quietZone 0 because the pass card supplies the margin. */}
      <QR value={value} size={size} color={colors.ink} backgroundColor="transparent" ecl="M" quietZone={0} />
    </View>
  );
}
