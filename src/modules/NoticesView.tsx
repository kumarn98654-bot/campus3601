import React, { useMemo, useState } from 'react';
import { Pin, Plus, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useCampus } from '../context/CampusContext';
import { NoticeAudience, NoticeCategory } from '../types/campus';

export function NoticesView() {
  const { state, addNotice, togglePinNotice, deleteNotice } = useCampus();
  const [catFilter, setCatFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Academic' as NoticeCategory,
    audience: 'All Campus' as NoticeAudience,
    author: 'Office of Academic Affairs',
    pinned: false,
    content: '',
  });

  const sortedNotices = useMemo(() => {
    return state.notices
      .filter((n) => catFilter === 'All' || n.category === catFilter)
      .slice()
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [state.notices, catFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    addNotice({
      ...form,
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setForm({
      title: '',
      category: 'Academic',
      audience: 'All Campus',
      author: 'Office of Academic Affairs',
      pinned: false,
      content: '',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {(['All', 'Academic', 'Examination', 'Finance', 'Campus Event'] as const).map(
            (category) => (
              <button
                key={category}
                type="button"
                onClick={() => setCatFilter(category)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  catFilter === category
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {category}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Publish Notice
        </button>
      </div>

      {/* Notices Feed */}
      <div className="space-y-4">
        {sortedNotices.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No announcements published in this category yet.
          </div>
        ) : (
          sortedNotices.map((notice) => (
            <article
              key={notice.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    {notice.pinned && (
                      <>
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          Pinned Announcement
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {notice.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Audience: {notice.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{notice.publishedAt}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {notice.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePinNotice(notice.id)}
                    aria-label={notice.pinned ? 'Unpin notice' : 'Pin notice'}
                    title={notice.pinned ? 'Unpin notice' : 'Pin notice'}
                    className={`p-1.5 rounded-md transition-colors ${
                      notice.pinned
                        ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNotice(notice.id)}
                    aria-label={`Delete notice ${notice.title}`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-4xl">
                {notice.content}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                Issued by {notice.author}
              </div>
            </article>
          ))
        )}
      </div>

      {/* Publish Notice Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Campus Notice"
        subtitle="Broadcast official circulars to students and faculty."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Headline
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Winter Break Library Hours Schedule"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as NoticeCategory })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="Academic">Academic</option>
                <option value="Examination">Examination</option>
                <option value="Finance">Finance</option>
                <option value="Campus Event">Campus Event</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Audience
              </label>
              <select
                value={form.audience}
                onChange={(e) =>
                  setForm({ ...form, audience: e.target.value as NoticeAudience })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="All Campus">All Campus</option>
                <option value="Students">Students</option>
                <option value="Faculty">Faculty</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Issuing Authority
            </label>
            <input
              required
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Circular Details
            </label>
            <textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write the complete notice announcement..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            Pin this notice to the top of the board and dashboard
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-600"
            >
              Publish Notice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
