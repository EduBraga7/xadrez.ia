import { Board } from './Board';

/** Link do APK (EAS Build). Sem ele, o botão aparece como "em breve". */
const APK_URL = process.env.NEXT_PUBLIC_APK_URL ?? '';

const FEATURES = [
  { icon: 'target', title: 'Jogue contra o computador', text: '8 níveis, de iniciante (≈400) a mestre (≈2600), com relógio, dicas e barra de avaliação.' },
  { icon: 'bolt', title: 'Bot que se adapta a você', text: 'Um rating que sobe quando você vence e desce quando perde, até achar o seu ponto de desafio.' },
  { icon: 'spark', title: 'Coach que explica', text: '"Por quê?" mostra o melhor lance e o motivo. "Ameaças?" revela o plano do adversário.' },
  { icon: 'cap', title: 'Curso completo', text: '6 módulos, dos fundamentos aos finais, com demonstrações animadas, quizzes e prova final.' },
  { icon: 'bulb', title: 'Puzzles com repetição espaçada', text: '174 puzzles verificados pelo motor. Os que você erra voltam na hora certa.' },
  { icon: 'book', title: 'Análise das suas partidas', text: 'Importe PGN ou partidas do Chess.com e veja cada lance classificado, com a sua precisão.' },
  { icon: 'flame', title: 'Meus erros viram treino', text: 'O app encontra seus padrões de erro (peça solta, garfo, mate sofrido) e treina você neles.' },
  { icon: 'trophy', title: 'Meta diária e sequência', text: 'Pequenas metas todo dia, sequência de dias e progresso salvo na sua conta.' },
];

const STEPS = [
  { n: '1', title: 'O motor calcula', text: 'O Stockfish roda dentro do seu celular e avalia cada posição, sem depender da internet.' },
  { n: '2', title: 'Só fatos verificados', text: 'O app envia à IA apenas os fatos que o motor confirmou: lances, avaliações e ameaças.' },
  { n: '3', title: 'A IA explica', text: 'O coach transforma esses fatos numa explicação simples, em português, sem inventar lances.' },
];

const FAQ = [
  { q: 'É grátis?', a: 'Sim. Jogar, treinar, o curso e a análise de partidas são gratuitos.' },
  { q: 'Funciona sem internet?', a: 'Sim. O motor roda no aparelho. Só o coach de IA e a sincronização da conta precisam de conexão.' },
  { q: 'Tem para iPhone?', a: 'O app ainda não está na App Store, mas você pode jogar pelo navegador do iPhone, com a mesma conta.' },
  { q: 'Meu progresso fica salvo?', a: 'Fica no celular e, se você criar uma conta, também na nuvem, para usar em outros aparelhos.' },
  { q: 'Como instalo o APK?', a: 'Baixe o arquivo no celular, abra e permita a instalação de fontes desconhecidas quando o Android pedir.' },
];

function Icon({ name }: { name: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/icons/${name}.png`} alt="" aria-hidden width={24} height={24} className="icon" />;
}

function Download({ big = false }: { big?: boolean }) {
  if (!APK_URL) {
    return (
      <span className={`btn btn-primary ${big ? 'btn-big' : ''} is-disabled`} aria-disabled="true">
        Download para Android em breve
      </span>
    );
  }
  return (
    <a className={`btn btn-primary ${big ? 'btn-big' : ''}`} href={APK_URL}>
      Baixar para Android (APK)
    </a>
  );
}

export default function Home() {
  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-tile.png" alt="" width={32} height={32} />
            <span>Xadrez IA</span>
          </a>
          <nav aria-label="Seções" className="nav-links">
            <a href="#recursos">Recursos</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#perguntas">Perguntas</a>
            <a href="/jogar" className="nav-cta">Jogar</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <p className="eyebrow">Treinador de xadrez com IA</p>
              <h1>
                Entenda o <em>porquê</em> de cada lance.
              </h1>
              <p className="lead">
                O Stockfish roda no seu celular e um coach de IA explica, em português, o que fazer e por quê. Jogue, treine
                puzzles e transforme seus erros em aprendizado.
              </p>
              <div className="cta">
                <a className="btn btn-primary btn-big" href="/jogar">
                  Jogar no navegador
                </a>
                <Download big />
              </div>
              <ul className="ticks">
                <li><Icon name="check" /> Grátis</li>
                <li><Icon name="check" /> Funciona offline</li>
                <li><Icon name="check" /> Em português</li>
              </ul>
            </div>

            <figure className="demo">
              <Board
                fen="r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4"
                highlight={['h5', 'f7']}
                label="Posição de xadrez: brancas jogam e dão mate com a dama em f7."
              />
              <figcaption className="bubble">
                <span className="bubble-tag"><Icon name="spark" /> Coach</span>
                <strong>Dxf7# é mate!</strong> A dama captura em f7 protegida pelo bispo de c4, e o rei preto não tem para onde
                fugir.
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="recursos" className="section">
          <div className="wrap">
            <h2>Tudo para evoluir no xadrez</h2>
            <p className="sub">Do primeiro lance até a análise das suas partidas, num só app.</p>
            <ul className="features">
              {FEATURES.map((f) => (
                <li key={f.title} className="card">
                  <Icon name={f.icon} />
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="como-funciona" className="section section-alt">
          <div className="wrap">
            <h2>Uma IA que não inventa lances</h2>
            <p className="sub">
              A maioria dos apps diz qual lance é melhor. O Xadrez IA também diz por quê, sem chutar: quem decide é o motor.
            </p>
            <ol className="steps">
              {STEPS.map((s) => (
                <li key={s.n} className="card">
                  <span className="step-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section">
          <div className="wrap sync">
            <div>
              <h2>Seu progresso em qualquer lugar</h2>
              <p className="sub">
                Crie uma conta e suas partidas, puzzles e o progresso do curso ficam salvos na nuvem. Continue no navegador ou
                em outro celular de onde parou.
              </p>
            </div>
            <ul className="ticks ticks-col">
              <li><Icon name="check" /> Sincronização com um toque</li>
              <li><Icon name="check" /> Seus dados só ficam visíveis para você</li>
              <li><Icon name="check" /> Jogue também pelo navegador, com a mesma conta</li>
            </ul>
          </div>
        </section>

        <section id="perguntas" className="section section-alt">
          <div className="wrap narrow">
            <h2>Perguntas frequentes</h2>
            <div className="faq">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section final">
          <div className="wrap narrow center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-tile.png" alt="" width={72} height={72} className="final-logo" />
            <h2>Comece a treinar hoje</h2>
            <p className="sub">Grátis, em português e sem anúncios. No navegador ou no Android, com a mesma conta.</p>
            <div className="cta cta-center">
              <a className="btn btn-primary btn-big" href="/jogar">Jogar no navegador</a>
              <Download big />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <span>© {new Date().getFullYear()} Xadrez IA</span>
          <span>Motor de xadrez: Stockfish (GPL-3.0)</span>
        </div>
      </footer>
    </>
  );
}
