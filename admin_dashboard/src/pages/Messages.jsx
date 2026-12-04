import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { contentService } from '../services/contentService';
import { DataTable, ConfirmDialog, ViewModal, ActionButtons } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

export default function Messages() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [delId, setDelId] = useState(null);

  const { data: messages = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'messages'],
    queryFn: () => contentService.getMessages().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'messages'] });

  const markRead = async (id) => {
    await contentService.markRead(id);
    queryClient.setQueryData(['admin', 'messages'], (old = []) =>
      old.map((m) => (m.id === id ? { ...m, isRead: true } : m))
    );
  };

  const cols = [
    {
      key: 'isRead',
      label: 'Status',
      render: (m) =>
        m.isRead ? (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">Read</span>
        ) : (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brandBlue text-white">New</span>
        ),
    },
    { key: 'name', label: 'Sender' },
    { key: 'email', label: 'Email' },
    {
      key: 'subject',
      label: 'Subject',
      render: (m) => <span className={!m.isRead ? 'font-semibold text-navy' : 'text-slate-600'}>{m.subject}</span>,
    },
    { key: 'createdAt', label: 'Date', render: (m) => formatters.date(m.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (m) => (
        <ActionButtons
          onView={() => {
            setSelected(m);
            if (!m.isRead) markRead(m.id);
          }}
          onDelete={() => setDelId(m.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Contact Messages</h1>
        <p className="text-sm text-slate-500 mt-0.5">Read and manage inquiries submitted from the website</p>
      </div>

      <DataTable
        columns={cols}
        data={messages}
        loading={loading}
        emptyMsg="No messages yet."
        searchKeys={['name', 'email', 'subject', 'message']}
        searchPlaceholder="Search sender, subject, message..."
        filename="messages"
        defaultSort={{ key: 'createdAt', direction: 'desc' }}
      />

      <ViewModal isOpen={Boolean(selected)} title={selected?.subject} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="text-slateBrand">
              From: <strong className="text-navy">{selected.name}</strong> &lt;{selected.email}&gt;
            </div>
            {selected.phone && <div className="text-slateBrand">Phone: {selected.phone}</div>}
            <div className="bg-slate-50 rounded-xl p-4 text-navy whitespace-pre-line border border-slate-100">
              {selected.message}
            </div>
            <div className="text-xs text-slate-400">{formatters.date(selected.createdAt)}</div>
          </div>
        )}
      </ViewModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this contact message?"
        onConfirm={async () => {
          await contentService.deleteMessage(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />
    </div>
  );
}
