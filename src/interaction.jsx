import React, { useEffect, useRef, useState } from 'react';

const languages = ['ru', 'en'];

export function LanguageSwitch({ language, selectedLanguage, onChange, labels }) {
  const marker = useRef(null);
  const pointer = useRef(null);
  const suppressClick = useRef(false);
  const [offset, setOffset] = useState(null);

  function startDrag(event) {
    const button = event.target.closest('button');
    if (!event.isPrimary || event.button !== 0 || !button) return;
    suppressClick.current = false;
    const width = marker.current.getBoundingClientRect().width;
    pointer.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      width,
      base: selectedLanguage === 'en' ? width : 0,
      axis: null,
    };
    button.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const drag = pointer.current;
    if (drag?.id !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    const vertical = event.clientY - drag.startY;
    if (!drag.axis) {
      if (Math.max(Math.abs(delta), Math.abs(vertical)) < 7) return;
      drag.axis = Math.abs(delta) > Math.abs(vertical) * 1.25 ? 'horizontal' : 'vertical';
    }
    suppressClick.current = true;
    if (drag.axis === 'vertical') return;
    setOffset(Math.max(0, Math.min(drag.width, drag.base + delta)));
  }

  function endDrag(event) {
    const drag = pointer.current;
    if (drag?.id !== event.pointerId) return;
    pointer.current = null;
    setOffset(null);
    if (drag.axis === 'horizontal' && event.type === 'pointerup') {
      onChange(drag.base + event.clientX - drag.startX >= drag.width / 2 ? 'en' : 'ru');
    }
  }

  return (
    <div
      className="language-switch"
      role="group"
      aria-label={labels.language}
      data-dragging={offset !== null}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail > 0) {
          event.stopPropagation();
          suppressClick.current = false;
        }
      }}
    >
      <span
        ref={marker}
        className="language-switch-marker"
        data-language={selectedLanguage}
        style={offset === null ? undefined : { transform: `translateX(${offset}px)` }}
        aria-hidden="true"
      />
      {languages.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          aria-pressed={language === item}
          data-selected={selectedLanguage === item}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function AmbientLights({ tone }) {
  const field = useRef(null);

  useEffect(() => {
    const layer = field.current;
    const canFollow = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');

    function center() {
      layer.style.setProperty('--drift-x', '0px');
      layer.style.setProperty('--drift-y', '0px');
    }

    function follow(event) {
      if (!canFollow.matches || event.pointerType !== 'mouse') return;
      layer.style.setProperty('--drift-x', `${(event.clientX / window.innerWidth - 0.5) * 70}px`);
      layer.style.setProperty('--drift-y', `${(event.clientY / window.innerHeight - 0.5) * 46}px`);
    }

    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('blur', center);
    document.documentElement.addEventListener('pointerleave', center);
    canFollow.addEventListener('change', center);
    return () => {
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('blur', center);
      document.documentElement.removeEventListener('pointerleave', center);
      canFollow.removeEventListener('change', center);
    };
  }, []);

  return (
    <div className="ambient-scene" aria-hidden="true">
      <div className="ambient-follow" ref={field}>
        <div className="ambient-blob absolute left-[-10%] top-[-12%] h-[26rem] w-[26rem]" />
        <div className="ambient-blob ambient-blob-slow absolute bottom-[-18%] right-[-8%] h-[29rem] w-[29rem]" />
        <div className="ambient-blob ambient-blob-mid absolute right-[14%] top-[18%] h-[24rem] w-[24rem]" data-tone={tone} />
      </div>
    </div>
  );
}
