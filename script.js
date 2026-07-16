// さかな診断 — 質問データ・診断ロジック
// axis: 'EI' | 'SN' | 'TF' | 'JP'
// dir: 1 => 回答が「当てはまる」ほど軸の正極（E/S/T/J）に近づく
//     -1 => 回答が「当てはまる」ほど軸の負極（I/N/F/P）に近づく
const QUESTIONS = [
  { text: "初対面の人ともすぐに打ち解けられる方だ。", axis: "EI", dir: 1 },
  { text: "大人数の集まりに参加すると元気が湧いてくる。", axis: "EI", dir: 1 },
  { text: "思ったことは、あまり迷わずすぐ口に出すタイプだ。", axis: "EI", dir: 1 },
  { text: "一人でゆっくり過ごす時間が何より落ち着く。", axis: "EI", dir: -1 },
  { text: "大勢がいる場では、聞き役に回ることが多い。", axis: "EI", dir: -1 },
  { text: "行動する前に、頭の中でじっくり考えをまとめたい。", axis: "EI", dir: -1 },

  { text: "物事は具体的な事実やデータに基づいて判断したい。", axis: "SN", dir: 1 },
  { text: "過去の経験や実績を、判断のよりどころにするほうだ。", axis: "SN", dir: 1 },
  { text: "空想的な話より、目の前の現実的な話のほうが好きだ。", axis: "SN", dir: 1 },
  { text: "物事の背後にある意味やパターンを考えるのが好きだ。", axis: "SN", dir: -1 },
  { text: "新しいアイデアや可能性を思いつくとワクワクする。", axis: "SN", dir: -1 },
  { text: "「もしこうだったら」という空想をよくする。", axis: "SN", dir: -1 },

  { text: "決断するときは、感情より論理を優先するほうだ。", axis: "TF", dir: 1 },
  { text: "人の相談を受けると、まず原因を整理して考えたくなる。", axis: "TF", dir: 1 },
  { text: "公平さを保つためなら、多少厳しい指摘もためらわない。", axis: "TF", dir: 1 },
  { text: "誰かが困っていると、自分のことのように放っておけない。", axis: "TF", dir: -1 },
  { text: "その場の雰囲気や人の気持ちを最優先に考えて動く。", axis: "TF", dir: -1 },
  { text: "正しさよりも、その場の人間関係を大切にしたい。", axis: "TF", dir: -1 },

  { text: "旅行やイベントは、事前にスケジュールを決めておきたい。", axis: "JP", dir: 1 },
  { text: "締め切りよりかなり前に、物事を終わらせないと落ち着かない。", axis: "JP", dir: 1 },
  { text: "身の回りのものは、きちんと整理整頓されていないと気になる。", axis: "JP", dir: 1 },
  { text: "計画よりも、その場の流れに任せる方が性に合う。", axis: "JP", dir: -1 },
  { text: "締め切り直前に集中して、一気に片付けるタイプだ。", axis: "JP", dir: -1 },
  { text: "予定はあくまで目安。気分次第で自由に変えたい。", axis: "JP", dir: -1 },
];

// 4文字タイプ（MBTI準拠の4軸）ごとの、さかなタイプ定義
// ※世間的なイメージ（勤勉・お祝い事・トゲトゲ・地震予知・回遊 etc.）を性格特性にマッピングした、独自のエンタメ設定です
const FISH = {
  ISTJ: { name: "マグロ", emoji: "🐟", color: "#1c3f66", catch: "止まらず突き進む、堅実な努力家", desc: "泳ぎを止めると生きていけないマグロのように、コツコツ動き続けることで安心感を得るタイプ。約束や役割には人一倍真面目で、周囲からの信頼も厚い、群れの縁の下の力持ちです。" },
  ISFJ: { name: "サケ", emoji: "🐟", color: "#c96a4d", catch: "故郷を守り抜く、献身の人", desc: "生まれた川に必ず戻ってくるサケのように、大切な人や場所への忠誠心が強いタイプ。地味に見えて実は誰よりも粘り強く、周囲を陰から支え続ける頼れる存在です。" },
  INFJ: { name: "ナマズ", emoji: "🐟", color: "#4a4032", catch: "予知能力を持つ、神秘の直感者", desc: "地震を予知すると言われるナマズのように、人の気持ちや場の空気の変化を敏感に察知するタイプ。物静かながら内側には強い理想を持ち、深いところで人と繋がりたいと願っています。" },
  INTJ: { name: "コイ", emoji: "🐟", color: "#8a6d3b", catch: "龍門を目指す、野心的な戦略家", desc: "滝を登り龍になるという「登竜門」の伝説を持つコイのように、長期的なビジョンに向けて着実に力を蓄えるタイプ。物事を俯瞰し、独自の戦略で目標を達成していきます。" },
  ISTP: { name: "フグ", emoji: "🐡", color: "#d8a24a", catch: "無骨だけど芯のある、職人肌", desc: "膨らんで身を守るフグのように、警戒心が強く不器用に見えて、実は誰より的確な判断力を持つタイプ。無駄口は少ないですが、手を動かすことにかけては誰にも負けません。" },
  ISFP: { name: "サンマ", emoji: "🐟", color: "#5b6b7a", catch: "季節を纏う、繊細な芸術家肌", desc: "秋の味覚として愛されるサンマのように、素朴だけれど独自の美意識を持つタイプ。目立つことは好みませんが、感性豊かでその場の空気をやさしく彩ります。" },
  INFP: { name: "メダカ", emoji: "🐟", color: "#7a9e7e", catch: "マイペースに夢を追う、穏やかな詩人", desc: "小さな群れでゆるやかに寄り添って泳ぐメダカのように、自分の世界観を大切にしながら周囲とも穏やかに調和するタイプ。心の中には静かに燃える理想を持っています。" },
  INTP: { name: "ウナギ", emoji: "🐟", color: "#3d3d3d", catch: "謎多き道を辿る、孤高の探究者", desc: "生態の多くが今も謎に包まれているウナギのように、独自の思考の世界を旅するのが好きなタイプ。人には理解されにくくても、自分だけの答えを探し続ける探究心の持ち主です。" },
  ESTP: { name: "カツオ", emoji: "🐟", color: "#2c5f7c", catch: "その日を全力で生きる、自由人", desc: "群れで猛スピードを出して回遊するカツオのように、勢いとフットワークの軽さが持ち味のタイプ。細かいことにくよくよせず、今この瞬間を全力で楽しみます。" },
  ESFP: { name: "キンギョ", emoji: "🐠", color: "#e2534f", catch: "みんなを惹きつける、華やかな人気者", desc: "観賞用として愛されてきたキンギョのように、その場にいるだけで周りを明るくするタイプ。人を楽しませることが大好きで、いつも注目の的です。" },
  ENFP: { name: "アジ", emoji: "🐟", color: "#4fa3a0", catch: "誰とでも仲良くなれる、自由な旅人", desc: "群れで自由に回遊するアジのように、フットワーク軽くいろいろな人やコミュニティに顔を出すタイプ。人懐っこく、新しい出会いからアイデアをどんどん広げていきます。" },
  ENTP: { name: "タチウオ", emoji: "🐟", color: "#9aa5ad", catch: "鋭くきらめく、異端の発明家", desc: "刀のように鋭く銀色に輝くタチウオのように、鋭い視点とユニークな発想で周囲を驚かせるタイプ。議論を楽しみ、既存のやり方に飽き足らず新しい切り口を探し続けます。" },
  ESTJ: { name: "クマノミ", emoji: "🐠", color: "#e8792e", catch: "縄張りを守り抜く、頼れる管理者", desc: "イソギンチャクの中の縄張りを整然と守るクマノミのように、決めたルールや役割をきっちり果たすタイプ。面倒見がよく、任されたコミュニティを着実にまとめ上げます。" },
  ESFJ: { name: "イワシ", emoji: "🐟", color: "#5c8fb0", catch: "大群で支え合う、世話好きな仲間思い", desc: "大きな群れをつくり助け合いながら生きるイワシのように、周囲との調和を大切にするタイプ。誰かのために動くことに喜びを感じ、場の雰囲気を温かくまとめます。" },
  ENFJ: { name: "タイ", emoji: "🐟", color: "#e07a8b", catch: "みんなに慕われる、おめでたい主人公", desc: "お祝いの席に欠かせない縁起の良い魚、タイのように、人を惹きつけ場を華やかにするタイプ。周囲の成長や幸せを心から願い、自然と人の輪の中心に立ちます。" },
  ENTJ: { name: "サメ", emoji: "🦈", color: "#3a4a56", catch: "群れの頂点に立つ、生まれながらの指揮官", desc: "海の食物連鎖の頂点に立つサメのように、圧倒的な行動力と決断力を持つタイプ。目標を定めたら迷わず突き進み、自然と周囲を導くリーダーになります。" },
};

const AXES = [
  { key: "EI", pos: "E", neg: "I" },
  { key: "SN", pos: "S", neg: "N" },
  { key: "TF", pos: "T", neg: "F" },
  { key: "JP", pos: "J", neg: "P" },
];

const state = {
  index: 0,
  answers: new Array(QUESTIONS.length).fill(null),
};

const screens = {
  start: document.getElementById("screen-start"),
  quiz: document.getElementById("screen-quiz"),
  result: document.getElementById("screen-result"),
};

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function renderQuestion() {
  const q = QUESTIONS[state.index];
  document.getElementById("question-text").textContent = q.text;
  document.getElementById("progress-label").textContent = `${state.index + 1} / ${QUESTIONS.length}`;
  document.getElementById("progress-fill").style.width = `${(state.index / QUESTIONS.length) * 100}%`;

  const buttons = document.querySelectorAll(".answer-btn");
  buttons.forEach((btn) => {
    btn.classList.toggle("selected", Number(btn.dataset.value) === state.answers[state.index]);
  });

  document.getElementById("btn-back").disabled = state.index === 0;
}

function answerQuestion(value) {
  state.answers[state.index] = value;
  if (state.index < QUESTIONS.length - 1) {
    state.index += 1;
    renderQuestion();
  } else {
    document.getElementById("progress-fill").style.width = "100%";
    setTimeout(showResult, 200);
  }
}

function goBack() {
  if (state.index > 0) {
    state.index -= 1;
    renderQuestion();
  }
}

function computeType() {
  const scores = { EI: 0, SN: 0, TF: 0, JP: 0 };
  QUESTIONS.forEach((q, i) => {
    const raw = state.answers[i];
    if (raw == null) return;
    const centered = raw - 3; // -2..2
    scores[q.axis] += centered * q.dir;
  });

  let code = "";
  AXES.forEach((axis) => {
    code += scores[axis.key] >= 0 ? axis.pos : axis.neg;
  });
  return { code, scores };
}

function showResult() {
  const { code } = computeType();
  const fish = FISH[code];

  document.getElementById("result-emoji").textContent = fish.emoji;
  document.getElementById("result-name").textContent = fish.name;
  document.getElementById("result-name").style.color = fish.color;
  document.getElementById("result-catch").textContent = fish.catch;
  document.getElementById("result-code").textContent = `TYPE: ${code}`;
  document.getElementById("result-desc").textContent = fish.desc;

  showScreen("result");
}

function resetQuiz() {
  state.index = 0;
  state.answers = new Array(QUESTIONS.length).fill(null);
  renderQuestion();
  showScreen("quiz");
}

document.getElementById("btn-start").addEventListener("click", () => {
  resetQuiz();
});

document.getElementById("answer-buttons").addEventListener("click", (e) => {
  const btn = e.target.closest(".answer-btn");
  if (!btn) return;
  answerQuestion(Number(btn.dataset.value));
});

document.getElementById("btn-back").addEventListener("click", goBack);
document.getElementById("btn-retry").addEventListener("click", resetQuiz);

document.getElementById("btn-share-x").addEventListener("click", () => {
  const { code } = computeType();
  const fish = FISH[code];
  const text = `【さかな診断】私は「${fish.name}」タイプでした！${fish.catch}\n${fish.emoji} TYPE: ${code}\n`;
  const url = window.location.href.split("?")[0];
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  window.open(shareUrl, "_blank", "noopener,noreferrer");
});

document.getElementById("btn-copy").addEventListener("click", async () => {
  const { code } = computeType();
  const fish = FISH[code];
  const text = `【さかな診断】私は「${fish.name}」タイプでした！${fish.catch}（TYPE: ${code}）`;
  try {
    await navigator.clipboard.writeText(text);
    const btn = document.getElementById("btn-copy");
    const original = btn.textContent;
    btn.textContent = "コピーしました！";
    setTimeout(() => (btn.textContent = original), 1500);
  } catch (err) {
    alert(text);
  }
});
