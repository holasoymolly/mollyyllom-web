import { CSSProperties, FC } from 'react';
import { COURSE_NAME } from './pricing';

/**
 * The course's signature, from the cover (talleres/lanzamiento/portada/generar.py):
 * two violet sweat drops jumping off the angle of the A in “IA”. Same path and
 * same em measures as the cover, so the web and the printed pieces match.
 */
const DROP_PATH = 'M50 0C50 0 94 58 94 84A44 44 0 0 1 6 84C6 58 50 0 50 0Z';

export const Gota: FC<{ className?: string; style?: CSSProperties }> = ({ className, style }) => (
  <svg viewBox="0 0 100 130" className={className} style={style} aria-hidden focusable="false">
    <path d={DROP_PATH} fill="currentColor" />
  </svg>
);

/** The two drops, sized in em of the surrounding title. Needs a `relative inline-block` parent. */
export const Gotas: FC<{ className?: string }> = ({ className = 'text-violet-500' }) => (
  <>
    <Gota className={`absolute ${className}`} style={{ width: '.17em', right: '-.24em', top: '-.02em', transform: 'rotate(-18deg)' }} />
    <Gota className={`absolute ${className}`} style={{ width: '.09em', right: '-.36em', top: '.2em', transform: 'rotate(-26deg)' }} />
  </>
);

/**
 * “Que la IA” / “sude.” in two lines, drops on the IA, second line in violet.
 * Falls back to the plain name if it ever stops containing “IA”.
 */
export const CourseWordmark: FC<{ secondClassName?: string; dropClassName?: string }> = ({
  secondClassName = 'text-violet-500',
  dropClassName,
}) => {
  const i = COURSE_NAME.lastIndexOf('IA');
  if (i < 0) return <>{COURSE_NAME}</>;
  const before = COURSE_NAME.slice(0, i);
  const rest = COURSE_NAME.slice(i + 2).trim();
  return (
    <>
      <span className="whitespace-nowrap">
        {before}
        <span className="relative inline-block">
          IA
          <Gotas className={dropClassName} />
        </span>
      </span>{' '}
      <br />
      <span className={secondClassName}>{rest}.</span>
    </>
  );
};
