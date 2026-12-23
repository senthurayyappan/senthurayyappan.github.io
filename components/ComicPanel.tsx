'use client';

import Link from 'next/link';
import Image from 'next/image';
import React, { useId, useRef } from 'react';
import { Panel } from '@senthur/sa-ui/react';
import { PanelBubble, usePanelBubble } from './PanelBubble';

interface ComicPanelProps {
  /** Optional: URL for the background image */
  imageSrc?: string;
  /** Optional: Position for the background image (CSS background-position) */
  imagePosition?: string;
  /** Optional: Text for the corner caption */
  title?: string;
  /** Optional: Position for the corner caption */
  titlePosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Optional: Shown in a speech bubble on hover, focus or tap. Needs a title to point at */
  description?: string;
  /** Optional: Always shown, in a strip under the artwork. Replaces `children` */
  caption?: React.ReactNode;
  /** Content to render inside the panel (e.g., speech bubbles) */
  children?: React.ReactNode;
  /** Additional CSS classes for grid layout or custom styling */
  className?: string;
  /** Additional CSS classes for the children */
  childrenClassName?: string;
  /** Optional: URL to link the panel to */
  href?: string;
  /** Whether links open in a new tab (default: true) */
  newTab?: boolean;
  /** Whether to prioritize this image loading (default: false) */
  priority?: boolean;
}

const ComicPanel: React.FC<ComicPanelProps> = ({
  imageSrc,
  imagePosition = 'center', // Default center position
  title,
  titlePosition = 'top-left', // Default title position
  description,
  caption,
  children,
  className = '',
  childrenClassName = '',
  href, // Destructure the new href prop
  newTab = true, // Default to opening in new tab
  priority = false, // Default to not prioritizing
}) => {
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const { open, setOpen, handlers } = usePanelBubble(Boolean(title && description));

  const art = imageSrc && (
    <Image
      src={imageSrc}
      alt=""
      fill
      className="panel-art pointer-events-none"
      style={{ objectPosition: imagePosition }}
      priority={priority}
      sizes="(max-width: 767px) 92vw, (max-width: 1200px) 50vw, 720px"
    />
  );

  return (
    <Panel
      ref={panelRef}
      className={`${className} comic-cell relative`}
      surfaceClassName={`panel ${href ? 'panel-link-hover' : ''} ${caption ? 'panel-captioned' : ''} h-full w-full`}
      interactive={Boolean(href)}
      {...handlers}
    >
        {/* A caption takes room from the artwork instead of covering it. */}
        {caption ? <div className="panel-art-frame">{art}</div> : art}

        {title && (description ? (
          <PanelBubble
            open={open}
            onOpenChange={setOpen}
            panelRef={panelRef}
            title={title}
            titlePosition={titlePosition}
          >
            {description}
          </PanelBubble>
        ) : (
          <p className={`text ${titlePosition}`}>{title}</p>
        ))}

        {/* The bubble only exists while it is open, so the page keeps its text here. */}
        {description && <span id={descriptionId} className="sr-only">{description}</span>}

        {caption && <div id={description ? undefined : descriptionId} className="panel-caption">{caption}</div>}

        {/* Children Wrapper */}
        {!caption && (
          <div className={`relative z-0 ${childrenClassName} h-full overflow-auto`}>
            {children}
          </div>
        )}

        {/* Keep one hit area above every decorative layer so titles, captions,
            and artwork all behave as the same link. */}
        {href && (
          <Link
            href={href}
            className="panel-hit-area"
            data-sketch="off"
            {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={title || 'Panel link'}
            aria-describedby={description || caption ? descriptionId : undefined}
          />
        )}
    </Panel>
  );
};

export default ComicPanel;
