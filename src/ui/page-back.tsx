import { ArrowLeft } from 'lucide-react';

export function PageBackButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="tool-secondary page-back"
      onClick={onClick}
    >
      <ArrowLeft size={17} aria-hidden="true" />
      {label}
    </button>
  );
}
