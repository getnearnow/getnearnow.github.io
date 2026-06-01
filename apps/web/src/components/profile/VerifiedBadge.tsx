import { Briefcase, GraduationCap, Linkedin } from 'lucide-react';

interface Props {
  type: string;
  compact?: boolean;
}

const CONFIG = {
  work: { icon: Briefcase, label: 'Work verified', color: 'text-blue-400' },
  student: { icon: GraduationCap, label: 'Student', color: 'text-violet-400' },
  linkedin: { icon: Linkedin, label: 'LinkedIn', color: 'text-[#0077b5]' },
};

export default function VerifiedBadge({ type, compact = false }: Props) {
  const config = CONFIG[type as keyof typeof CONFIG];
  if (!config) return null;

  const { icon: Icon, label, color } = config;

  if (compact) return <Icon className={`w-3 h-3 ${color}`} />;

  return (
    <span className={`inline-flex items-center gap-1 text-xs ${color}`}>
      <Icon className="w-3 h-3" />
      <span>{label}</span>
    </span>
  );
}
