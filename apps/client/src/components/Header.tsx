import Link from 'next/link';

export default function Header() {
  return (
    <header className="site-header">
      <nav aria-label="주 메뉴" className="site-nav">
        <Link href="/" className="site-name" aria-label="dev.hyoeun 홈">
          dev.hyoeun
        </Link>
        <div className="nav-links">
          <Link href="/posts">글</Link>
          <Link href="/about">소개</Link>
          <Link href="/activities">활동</Link>
        </div>
      </nav>
    </header>
  );
}
