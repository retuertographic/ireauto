export interface Typo {
  fontFamily?: string;
  fontSize?: string;
  fontSizeM?: string;
  fontWeight?: string;
  color?: string;
  textTransform?: string;
  letterSpacing?: string;
  lineHeight?: string;
  lineHeightM?: string;
  textAlign?: string;
  textAlignM?: string;
}

export interface Bg {
  css: string;
  /** Same layers with the 800 px phone images. */
  cssM?: string;
  size?: string;
  pos?: string;
}

export interface Img {
  src: string;
  /** 800 px phone version. */
  srcM?: string;
  alt?: string;
  w?: number | null;
  h?: number | null;
  frame?: { border?: string; padding?: string; bg?: string; shadow?: string; radius?: string };
}

export interface Btn {
  text: string;
  href?: string | null;
  bg?: string;
  color?: string;
  border?: string;
  borderWidth?: string;
  radius?: string;
  fontFamily?: string;
  fontSize?: string;
  letterSpacing?: string;
  align?: string;
}

export interface Slide {
  title?: string;
  titleTypo?: Typo | null;
  html?: string;
  bg?: string;
  bgImage?: Bg | null;
  image?: Img | null;
  button?: Btn | null;
  href?: string | null;
}

export interface FormField {
  tag: string;
  type?: string;
  name: string;
  placeholder?: string;
  label?: string;
  half?: boolean;
  options?: string[];
}

export interface Post {
  title: string;
  href?: string;
  image?: Img | null;
  excerpt?: string;
  meta?: string;
  /** Category links as HTML (Divi "post-meta"). */
  metaHtml?: string;
  /** "leer más" link text, when the module shows it. */
  more?: string;
}

/** Visual settings of a Divi blog module, measured on the live site. */
export interface PostsStyle {
  layout: "list" | "featured" | "grid";
  title?: Typo;
  meta?: Typo;
  excerpt?: Typo;
  more?: Typo;
  /** Space between articles (list/featured) or grid gap. */
  gap?: string;
  /** Padding inside each article (grid). */
  articlePadding?: string;
  columns?: number;
}

export interface Module {
  type: string;
  hideD?: boolean;
  hideM?: boolean;
  bg?: string;
  bgImage?: Bg;
  align?: string;
  color?: string;
  padding?: string;
  paddingM?: string;
  wD?: number;
  wM?: number;
  hD?: number;
  hM?: number;
  border?: string;
  filter?: string;
  blend?: string;
  maxWidth?: string;
  h?: Typo;
  p?: Typo;
  html?: string;
  text?: string;
  title?: string;
  subtitle?: string;
  author?: string;
  meta?: string;
  portrait?: string;
  href?: string;
  image?: Img;
  icon?: { ch: string; color: string; size: string };
  imgPos?: string;
  button?: Btn | string;
  buttons?: Btn[];
  height?: number;
  heightM?: number;
  logo?: Img;
  overlay?: string;
  h1?: Typo;
  sub?: Typo;
  slides?: Slide[];
  images?: Img[];
  fields?: FormField[];
  posts?: Post[];
  postsStyle?: PostsStyle;
  /** Slider: colour layer over each slide's background image. */
  slideOverlay?: string;
  cols?: { frac: number; modules: Module[] }[];
}

export interface Column {
  frac: number;
  hideD?: boolean;
  hideM?: boolean;
  bg?: string;
  bgImage?: Bg;
  padding?: string;
  paddingM?: string;
  border?: string;
  shadow?: string;
  justify?: string;
  modules: Module[];
}

export interface Row {
  hideD?: boolean;
  hideM?: boolean;
  width: number;
  padD?: string[];
  padM?: string[];
  padX?: string[];
  border?: string;
  offset?: "left" | "right";
  bg?: string;
  bgImage?: Bg;
  cols: Column[];
}

export interface Section {
  hideD?: boolean;
  hideM?: boolean;
  fullwidth?: boolean;
  padD?: string[];
  padM?: string[];
  bg?: string;
  bgImage?: Bg;
  anchors?: string[];
  modules?: Module[];
  rows: Row[];
}

export interface PageContent {
  slug: string;
  title: string;
  description: string;
  legacy?: boolean;
  html?: string;
  post?: { title?: string; meta?: string; featured?: Img | null };
  archive?: { posts: Post[] };
  sections: Section[];
}
