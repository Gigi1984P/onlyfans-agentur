import type { Meta, StoryObj } from '@storybook/react';
import { ConfirmDialog } from './confirm-dialog';

const meta: Meta<typeof ConfirmDialog> = {
  title: 'UI/ConfirmDialog',
  component: ConfirmDialog,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

export const DeleteCreator: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    onConfirm: () => {},
    title: 'Creator löschen',
    message: 'Bist du sicher, dass du diesen Creator löschen möchtest? Alle zugehörigen Daten werden unwiderruflich gelöscht.',
  },
};

export const DeleteEvent: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    onConfirm: () => {},
    title: 'Event löschen',
    message: 'Bist du sicher, dass du diesen Event löschen möchtest?',
  },
};

export const CancelSubscription: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    onConfirm: () => {},
    title: 'Abonnement kündigen',
    message: 'Möchtest du wirklich dein Abonnement kündigen? Du verlierst sofort den Zugriff auf alle Premium-Features.',
  },
};
