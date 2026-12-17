'use client';

import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { LEVEL_LABELS, type SkillGroupDto } from '@/lib/types';

interface SkillPickerModalProps {
  open: boolean;
  onClose: () => void;
  skillGroups: SkillGroupDto[];
  pickedSkills: Map<string, number>;
  onToggleSkill: (skillId: string) => void;
  onUpdateLevel: (skillId: string, level: number) => void;
  onClearAll: () => void;
  onApply: () => void;
  matchingLoading: boolean;
}

export function SkillPickerModal({
  open,
  onClose,
  skillGroups,
  pickedSkills,
  onToggleSkill,
  onUpdateLevel,
  onClearAll,
  onApply,
  matchingLoading,
}: SkillPickerModalProps) {
  const [skillQuery, setSkillQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const query = skillQuery.trim().toLowerCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#121212]">
              Tick chọn kỹ năng để đề xuất Job phù hợp
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Chọn kỹ năng và mức độ thành thạo; hệ thống sẽ tính điểm tương thích có trọng số & phân cấp Taxonomy.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search inside modal */}
        <div className="border-b border-neutral-100 bg-neutral-50 px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Tìm nhanh kỹ năng hoặc tên viết tắt (ReactJS, TS, Postgres, K8s...)..."
              className="w-full rounded-lg border border-neutral-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#ED1B2F] focus:outline-none"
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map((group) => {
              const filtered = group.skills.filter(
                (s) =>
                  !query ||
                  s.name.toLowerCase().includes(query) ||
                  s.aliases.some((a) => a.toLowerCase().includes(query)),
              );
              if (filtered.length === 0) return null;

              return (
                <div
                  key={group.id}
                  className="rounded-lg border border-neutral-200 bg-[#FAFAFA] p-3"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wide text-neutral-600">
                    {group.name}
                  </h3>
                  <div className="mt-2.5 max-h-52 space-y-1.5 overflow-y-auto pr-1">
                    {filtered.map((skill) => {
                      const checked = pickedSkills.has(skill.id);
                      const level = pickedSkills.get(skill.id) ?? 2;
                      return (
                        <div
                          key={skill.id}
                          className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition-colors ${
                            checked
                              ? 'bg-white shadow-xs ring-1 ring-[#ED1B2F]/40'
                              : 'hover:bg-white'
                          }`}
                        >
                          <label className="flex flex-1 cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleSkill(skill.id)}
                              className="h-3.5 w-3.5 accent-[#ED1B2F]"
                            />
                            <span
                              className={
                                checked
                                  ? 'font-semibold text-[#121212]'
                                  : 'text-neutral-700'
                              }
                            >
                              {skill.name}
                            </span>
                          </label>
                          {checked && (
                            <select
                              value={level}
                              onChange={(e) =>
                                onUpdateLevel(skill.id, Number(e.target.value))
                              }
                              className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 text-[11px] font-medium text-neutral-700"
                            >
                              {[1, 2, 3].map((lv) => (
                                <option key={lv} value={lv}>
                                  {LEVEL_LABELS[lv]}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50 px-6 py-3.5">
          <span className="text-xs font-medium text-neutral-600">
            Đã chọn <strong className="text-[#121212]">{pickedSkills.size}</strong> kỹ năng
          </span>
          <div className="flex items-center gap-2">
            {pickedSkills.size > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
              >
                Xóa tất cả
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Đóng
            </button>
            <button
              type="button"
              disabled={matchingLoading}
              onClick={() => {
                onApply();
                onClose();
              }}
              className="rounded-md bg-[#ED1B2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C81627] disabled:opacity-60"
            >
              {matchingLoading
                ? 'Đang tính toán...'
                : `Áp dụng & Đề xuất Job (${pickedSkills.size})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
