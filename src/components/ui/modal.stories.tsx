import type { Meta, StoryObj } from '@storybook/react';
import { Modal } from './modal';
import { useState } from 'react';

const meta: Meta<typeof Modal> = {
  title: 'UI/Modal',
  component: Modal,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    title: 'Post planen',
    children: (
      <div className="space-y-4">
        <p className="text-gray-400">Dies ist ein Beispiel-Modal für die Content-Planung.</p>
        <input
          placeholder="Titel eingeben..."
          className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white"
        />
      </div>
    ),
  },
};

export const WithForm: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    title: 'Creator erstellen',
    children: (
      <form className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Name</label>
          <input className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white" />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Plattform</label>
          <select className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white">
            <option>Influencer</option>
            <option>Instagram</option>
          </select>
        </div>
        <div className="flex gap-2 pt-2">
          <button className="flex-1 px-4 py-2 rounded-lg bg-gray-800 text-white">Abbrechen</button>
          <button className="flex-1 px-4 py-2 rounded-lg bg-pink-500 text-white">Speichern</button>
        </div>
      </form>
    ),
  },
};

export const LongContent: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    title: 'Chat-Template bearbeiten',
    children: (
      <div className="space-y-4">
        <input className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white" defaultValue="Willkommens-Nachricht" />
        <textarea
          className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white"
          rows={6}
          defaultValue={"Hallo! 🎉\n\nDanke für dein Abo! Ich freue mich dich hier zu sehen.\n\nSchreib mir gerne eine Nachricht!\n\nLiebe Grüße"}
        />
        <div className="flex gap-2">
          <button className="flex-1 px-4 py-2 rounded-lg bg-gray-800 text-white">Abbrechen</button>
          <button className="flex-1 px-4 py-2 rounded-lg bg-pink-500 text-white">Speichern</button>
        </div>
      </div>
    ),
  },
};
