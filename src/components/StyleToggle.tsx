import { useStyle } from '@/utils/styleMode'

/** Floating style toggle (classic ↔ paper 紙墨), fixed bottom-right beside ThemeToggle.
 *  Shows the CURRENT style glyph (紙 = paper active, 原 = classic active), same
 *  convention as ThemeToggle showing the current theme. */
function StyleToggle() {
  const [style, toggle] = useStyle()
  const paper = style === 'paper'
  return (
    <button
      onClick={toggle}
      title={paper ? '切換為經典風格' : '切換為紙墨風格（紙墨編輯風）'}
      aria-label={paper ? 'Switch to classic style' : 'Switch to paper style'}
      aria-pressed={paper}
      className="fixed bottom-4 right-[4.25rem] z-50 flex items-center justify-center w-11 h-11 rounded-full shadow-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-400 dark:hover:border-blue-500 transition-colors text-base"
    >
      {paper ? '紙' : '原'}
    </button>
  )
}

export default StyleToggle