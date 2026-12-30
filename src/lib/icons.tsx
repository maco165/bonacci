// 小さい印。線は文字の色で引く
import type { ComponentChildren } from 'preact';
import type { FieldId } from '../content/curriculum';

const Icon = ({ children, size = 16 }: { children: ComponentChildren; size?: number }) => (
  <svg class="ic" viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{children}</svg>
);

/** 領域の印: 数と式・図形・量と関数・データと確率 */
export const FieldIcon = ({ field }: { field: FieldId }) => (
  <Icon>
    {field === 'n' && <path d="M5 2v6M2 5h6M8.500 14l5-9M9 12.500h5" transform="translate(-.3 0)" />}
    {field === 's' && <path d="M8 2.500L14 13.500H2z" />}
    {field === 'c' && <path d="M2 2v12h12M4.500 11C8 11 9 8 13 3" />}
    {field === 'd' && <path d="M3 14V9M8 14V3M13 14V6" stroke-width="2.800" />}
  </Icon>
);
/** 「できた」の印。まだの札では、書式 (.ok) が隠す */
export const Done = () => <span class="ok"><Icon><path d="M2.500 8.500L6.500 12.500L13.500 4" stroke-width="2.600" /></Icon><span class="vh">できた</span></span>;
export const Sliders = () => <Icon size={20}><path d="M1.500 4.500h6M12.500 4.500h2M1.500 11.500h2M8.500 11.500h6" /><circle cx="10" cy="4.500" r="2.200" /><circle cx="6" cy="11.500" r="2.200" /></Icon>;
export const Code = () => <Icon size={20}><path d="M5 4L1.500 8L5 12M11 4L14.500 8L11 12M9.300 2.500L6.700 13.500" stroke-width="1.700" /></Icon>;
/** AI に聞く */
export const Chat = () => <Icon><path d="M2 3h12v8H8l-3.500 3v-3H2z" stroke-width="1.700" /></Icon>;
/** コピーする */
export const Copy = () => <Icon><path d="M6 5.500h7.500v8.500H6zM10.500 5.500V2H2.500v9H6" stroke-width="1.700" /></Icon>;
export const Out = () => <Icon size={12}><path d="M5 2.500H2.500v11h11V11M9 2h5v5M14 2L7.500 8.500" stroke-width="1.700" /></Icon>;
