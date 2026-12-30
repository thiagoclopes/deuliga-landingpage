import type { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, type HTMLMotionProps } from 'motion/react';
import { SPRING_SNAPPY } from '../../lib/motion';

const MotionLink = motion.create(Link);

type ButtonVariant = 'primary' | 'secondary' | 'ghost-light';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

type ButtonAsButton = BaseProps &
  Omit<HTMLMotionProps<'button'>, keyof BaseProps> & {
    href?: undefined;
    to?: undefined;
  };

type ButtonAsAnchor = BaseProps &
  Omit<HTMLMotionProps<'a'>, keyof BaseProps> & {
    href: string;
    to?: undefined;
  };

type MotionLinkProps = ComponentProps<typeof MotionLink>;

type ButtonAsLink = BaseProps &
  Omit<MotionLinkProps, keyof BaseProps> & {
    to: string;
    href?: undefined;
  };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor | ButtonAsLink;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-orange text-white hover:bg-brand-orange-hover shadow-[0_10px_25px_-8px_rgba(244,122,32,0.45)] hover:shadow-[0_14px_30px_-8px_rgba(244,122,32,0.55)]',
  secondary:
    'bg-transparent text-brand-green border-[1.5px] border-brand-green hover:bg-brand-green/5',
  'ghost-light':
    'bg-transparent text-brand-cream border-[1.5px] border-brand-cream/40 hover:bg-brand-cream/10 hover:border-brand-cream/70',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  md: 'px-6 py-3 text-[0.95rem] rounded-xl gap-2.5',
  lg: 'px-7 py-3.5 text-base rounded-xl gap-2.5',
};

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'lg', className = '', children, ...rest } = props;

  const classes = [
    'group inline-flex items-center justify-center font-sans font-semibold whitespace-nowrap cursor-pointer',
    'transition-[color,background-color,border-color,box-shadow] duration-200',
    '[&>svg:last-child]:transition-transform [&>svg:last-child]:duration-200 [&>svg:last-child]:ease-out hover:[&>svg:last-child]:translate-x-1',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-cream',
    variantStyles[variant],
    sizeStyles[size],
    className,
  ].join(' ');

  if ('to' in props && props.to !== undefined) {
    const linkProps = rest as Omit<MotionLinkProps, keyof BaseProps>;
    return (
      <MotionLink
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={SPRING_SNAPPY}
        className={classes}
        {...linkProps}
      >
        {children}
      </MotionLink>
    );
  }

  if ('href' in props && props.href !== undefined) {
    const anchorProps = rest as Omit<HTMLMotionProps<'a'>, keyof BaseProps>;
    return (
      <motion.a
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={SPRING_SNAPPY}
        className={classes}
        {...anchorProps}
      >
        {children}
      </motion.a>
    );
  }

  const buttonProps = rest as Omit<HTMLMotionProps<'button'>, keyof BaseProps>;
  return (
    <motion.button
      type={buttonProps.type ?? 'button'}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={SPRING_SNAPPY}
      className={classes}
      {...buttonProps}
    >
      {children}
    </motion.button>
  );
}
