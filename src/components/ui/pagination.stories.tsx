import type { Meta, StoryObj } from '@storybook/react';
import { Pagination } from './pagination';
import { useState } from 'react';

const meta: Meta<typeof Pagination> = {
  title: 'UI/Pagination',
  component: Pagination,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const FirstPage: Story = {
  args: {
    page: 1,
    totalPages: 5,
    total: 87,
    limit: 20,
    onPageChange: () => {},
  },
};

export const MiddlePage: Story = {
  args: {
    page: 3,
    totalPages: 5,
    total: 87,
    limit: 20,
    onPageChange: () => {},
  },
};

export const LastPage: Story = {
  args: {
    page: 5,
    totalPages: 5,
    total: 87,
    limit: 20,
    onPageChange: () => {},
  },
};

export const ManyPages: Story = {
  args: {
    page: 7,
    totalPages: 15,
    total: 287,
    limit: 20,
    onPageChange: () => {},
  },
};

export const Interactive = () => {
  const [page, setPage] = useState(3);
  return (
    <Pagination
      page={page}
      totalPages={5}
      total={87}
      limit={20}
      onPageChange={setPage}
    />
  );
};
