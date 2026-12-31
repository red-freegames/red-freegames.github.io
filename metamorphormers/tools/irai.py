# 依頼ファイルを書き出す
C=[
('bee','オオスズメバチ','Asian giant hornet (Vespa mandarinia)','orange-yellow','amber orange','a calm, heavily built man in his 40s, a veteran karate master with a thick neck and very short black hair greying at the temples, stern quiet face','A straight karate punch thrown directly at the viewer, extreme foreshortening. A long venomous stinger grows out of the back of the punching fist. Orange and black banded hornet shell covers the arms, chest and neck. Four veined transparent wings spread from his back.','the hornet with huge mandibles open, wings spread, stinger curled forward','motion streaks and torn leaves of a dark Japanese forest'),
('gomi','ミイデラゴミムシ','bombardier beetle (Pheropsophus jessoensis)','yellow and dark brown','hot orange','a wild, stocky man in his late 30s with messy brown hair, a scar across the nose and a dangerous grin','Both open palms thrust at the viewer, foreshortened, one high and one low. A round nozzle-like opening in each palm sprays a different boiling liquid; the two jets collide and explode. Yellow and brown spotted beetle shell on shoulders and arms.','the beetle with its abdomen raised, firing a cloud of boiling spray','explosion smoke, sparks and steam'),
('kuro','クロカタゾウムシ','black hard weevil (Pachyrhynchus infernalis)','jet black with cold steel-blue highlights','icy white-blue','a gigantic, broad-shouldered man in his 30s with slicked-back black hair, narrow eyes and an unimpressed face','He stands like a wall, both armored forearms raised together in front of him toward the viewer, foreshortened, not even trying to dodge. Smooth, swollen, mirror-polished black shell covers him like a fortress. Broken weapons and rock fragments shatter against him.','the weevil seen from the front, round glossy black body, long snout pointing at the viewer','shattered stone and dust in the air'),
('hera','ヘラクレスオオカブト','Hercules beetle (Dynastes hercules)','gold and black','golden yellow','a powerful tanned man in his 30s with short golden hair and a confident smirk','Both arms have become enormous black beetle horns, spread wide and closing in on the viewer like a giant pincer, extreme foreshortening. Olive-gold spotted shell on chest and shoulders.','the Hercules beetle rearing up with its huge upper and lower horns wide open','broken jungle trees and flying splinters of the Amazon'),
('mor','モルフォチョウ','blue morpho butterfly (Morpho)','metallic blue','bright sky blue','an elegant, mysterious woman in her 30s with long indigo hair and a faint cold smile','One hand reaches gracefully toward the viewer, foreshortened, its fingers dissolving into glowing blue butterflies. Half of her body is breaking apart into a swarm. Huge metallic blue wings behind her shoulders. Dark elegant fitted armor made of wing scales, fully clothed.','a gigantic morpho butterfly with wings fully open, eye spots visible','dark misty rainforest with hundreds of blue butterflies'),
('eel','デンキウナギ','electric eel (Electrophorus electricus)','electric yellow and dark olive','electric yellow','a thin, gloomy man in his late 20s with messy wavy dark olive hair around his face, tired eyes and dark circles','He leans forward lazily and stretches one long-fingered hand toward the viewer, foreshortened, blinding lightning leaping between the fingers. Smooth wet olive eel skin with glowing organs along arms and neck.','a huge electric eel coiling behind him, mouth open, body wrapped in lightning','black river water with lightning running across the surface'),
('bat','サバクトビバッタ','desert locust (Schistocerca gregaria)','yellow and black-brown','amber','a lean, dark-skinned Muay Thai fighter in his 20s with short black locs and a focused face','A flying knee strike coming straight at the viewer, the huge spiked locust leg in extreme foreshortening, fists up in guard. Yellow locust shell with black markings on legs, shoulders and forearms, long narrow wings open.','a gigantic desert locust in mid-leap, hind legs unfolding, wings open','a full moon, very close and huge, above a dark desert far below'),
('ari','サハラギンアリ','Saharan silver ant (Cataglyphis bombycina)','silver and steel blue','pale ice blue','an athletic woman in her late 20s with short silver hair blown back and a cool half-smile','Low sprinting pose rushing at the viewer, one arm swinging a long curved blade that grows from the forearm, extreme foreshortening. Mirror-like silver shell covered with fine shining hairs, fully armored.','the silver ant with long legs and open curved jaws, charging','sand exploding from speed, long razor-sharp light trails in the desert'),
('kiri','キリアツメゴミムシダマシ','fog-basking beetle (Onymacris unguicularis)','black with clear water blue','clear aqua','a slender, quiet man in his 30s with straight black hair to the jaw, sleepy cold eyes','Side stance with one arm stretched toward the viewer, index finger pointing, extreme foreshortening. A single perfect water drop at the fingertip fires a hair-thin water jet. Matte black ridged beetle shell covered in tiny water droplets.','the beetle doing a headstand on a dune, back covered in water droplets','morning fog over the Namib desert, thin blades of water slicing the air'),
('tako','ヒョウモンダコ','blue-ringed octopus (Hapalochlaena)','ochre with glowing neon blue rings','neon blue','a cheerful, handsome man in his 20s with curly brown hair and a friendly smile that feels dangerous','He offers one hand to the viewer like inviting to shake hands, foreshortened, while thick octopus arms with suckers grow from his back and shoulders and curl toward the viewer. Glowing blue rings light up all over his skin.','a giant blue-ringed octopus, arms spread like a halo, rings glowing','dark tropical sea, bubbles, faint blue light'),
('kura','ベニクラゲ','immortal jellyfish (Turritopsis dohrnii)','translucent pink and crimson','rose red','a clearly adult woman in her mid 20s with pale pink hair floating in water and a carefree smile','She floats toward the viewer with one open hand reaching out, foreshortened, a small red glowing core in the palm. A translucent jellyfish bell forms a hood and mantle over her head and shoulders, dozens of thin tentacles flow around her. Fitted dark suit, fully clothed.','a gigantic translucent jellyfish with a glowing crimson core and long tentacles','deep sea, broken clock-like ripples of light flowing backwards'),
('kuma','クマムシ','tardigrade, water bear (Tardigrada)','sandy brown with warm highlights','warm gold','a big, soft-looking but powerful man in his 30s with fluffy brown hair, with a sleepy, carefree face','He lounges in empty space, one huge clawed paw resting toward the viewer, extreme foreshortening. Thick wrinkled segmented tardigrade armor covers his whole body. Meteors break to pieces on his back and he does not care.','a colossal tardigrade floating behind him, round mouth, eight clawed legs','outer space, burning meteors, ice and flames at the same time'),
]
STYLE='''Japanese seinen manga style, extremely detailed ink linework, dramatic cross-hatching, heavy black shadows, strong rim light, high contrast, sharp and powerful. Mostly black, white and dark grey ink; color is used only for the accent colors and for iridescent shine on the shell. Same art style, same rendering and same level of detail as the attached reference image. Use the reference only for the style: do not copy its person, pose or creature.'''
COMMON='''Original design. Do not imitate any existing manga, anime or game character. No text, no letters, no logo, no signature, no frame, no blood, no gore.'''
FULL='''Paint the whole picture to all four edges. Do not leave any empty black rectangle or blank area.'''
o=[]; n=0
def item(id_,ja,size,body,use):
    global n; n+=1; o.append(f'### {n:02d}. {ja}\n\nファイル名：`{n:02d}-{id_}`　／　大きさ：{size}　／　使うところ：{use}\n\n```\n{body}\n```\n')
def sec(t,d): o.append(f'\n---\n\n## {t}\n\n{d}\n')
sec('A. 覚醒した姿（12枚）　★最優先','カード・題名・覚醒の場面・一撃に使います。**この12枚がそろえば、全13種が新しい見た目になります。** シャコの絵を見本として添付してください。')
for i,ja,en,ac,gl,man,pose,back,bg in C:
    item(i,ja,'縦 4:5（1408×1760 以上）',f'''Vertical 4:5 illustration. {STYLE}

FRONT: {man}, an adult, transformed with the power of the {en}. Waist-up or three-quarter view, low angle, facing the viewer. The shell or skin of the creature grows naturally out of the body, it is not a costume. {pose} The face is fully visible and never covered. {'One eye is closed, the other is half open and glows warm gold.' if i == 'kuma' else 'Both eyes are clearly visible and glow ' + gl + '.'} Correct human anatomy, correct fingers.

BACK: a gigantic, anatomically accurate {en} behind the person, at the upper left, filling the background: {back}. It is darker than the person, so the person stands out.

BACKGROUND: {bg}. The upper right and lower right are calmer and darker, but still painted.

Accent colors: {ac}. Head, antennae and hands stay inside the picture. {FULL}
{COMMON}''','カード／覚醒／一撃')
sec('B. 生き物だけの絵（13枚）','こはくを割って中から出てくる場面と、図鑑に使います。背景は切り抜くので、かならず無地の灰色にしてください。')
B=[('shako','モンハナシャコ','peacock mantis shrimp (Odontodactylus scyllarus)','green, red and blue iridescence','club arms raised, stalked eyes up, tail fan open')]+[(i,ja,en,ac,back) for i,ja,en,ac,gl,man,pose,back,bg in C]
for i,ja,en,ac,p in B:
    item(i+'-creature',ja+'（生き物だけ）','正方形 1:1（1400×1400 以上）',f'''Square 1:1 illustration. {STYLE}

One single {en}, whole body visible, anatomically accurate, dynamic three-quarter view: {p.replace(' behind him','').replace(' above him','')}. No person. Nothing touches or leaves the edges of the picture.

Background: completely flat, plain medium grey (#808080). No shadow on the ground, no scenery, no particles.
Accent colors: {ac}.
{COMMON}''','ガチャの中身／図鑑')
sec('C. 敵「ヌケガラ」（3枚）','人の形をした、からっぽの殻の巨人です。切り抜いて、3Dの風景の中に立たせます。')
F='A giant humanoid monster that is only an empty shed shell: bone-white hard plates over pitch-black joints, a smooth skull-like mask with two glowing orange eyes, a crown of short spikes on the head, long spikes on the back and shoulders. Through the cracks you can see that the inside is hollow and dark. It must not look like a cockroach or any specific insect.'
G='Background: completely flat, plain medium grey (#808080). No shadow, no scenery.'
for i,ja,p in [('foe-stand','敵：立ちはだかる','Full body from head to feet, extreme low angle as if seen by a small human in front of it, one arm raised high and about to strike.'),('foe-hit','敵：一撃をくらう','Full body from head to feet, low angle, the chest is caved in by an invisible punch from the front, the body bent backwards, cracks running through the whole shell, small fragments starting to fly.'),('foe-break','敵：くだけ散る','The shell bursts apart into many white plates and fragments and black dust flying toward the viewer. The inside is completely empty. No flesh, no organs.')]:
    item(i,ja,'縦 4:5（1408×1760 以上）',f'Vertical 4:5 illustration. {STYLE}\n\n{F}\n\n{p} The whole figure stays inside the picture.\n\n{G}\nAccent color: orange, only in the eyes.\n{COMMON}','戦いの場面')
sec('D. 戦う場所（4枚）','スマホの縦画面とPCの横画面の両方で使うので、正方形で、まん中は敵を立たせるために空けます。')
for i,ja,p in [('bg-japan','日本の山と島','a dark Japanese mountain forest with huge cedar trees, a smoking volcano far away, a low huge sun behind the clouds'),('bg-amazon','アマゾンの密林','the Amazon rainforest beside a black river, giant buttress roots and vines, shafts of light through the canopy'),('bg-africa','アフリカの砂漠','a vast African desert with sharp dune ridges and wind-blown sand, a huge pale sun, thin fog near the ground'),('bg-reef','サンゴ礁の海','the bottom of a tropical coral reef seen from the sea floor, giant corals at both sides, light rays coming from the surface, bubbles')]:
    item(i,ja,'正方形 1:1（2048×2048 以上）',f'Square 1:1 landscape illustration. {STYLE}\n\n{p[0].upper()+p[1:]}. Seen from a very low eye level, the horizon a little below the middle. Big objects only at the left and right sides; the center is open ground where a giant can stand. No people, no animals.\n\nAccent color: a little vermilion red in the light only. {FULL}\n{COMMON}','戦いの背景')
sec('E. ガチャのこはく（3枚）','色は、珍しさに合わせてこちらで変えます。形と質感だけお願いします。')
for i,ja,p in [('amber','こはく：割れる前','One large raw piece of amber, the size of a human head, translucent golden honey color, glowing softly from the inside, with small air bubbles and thin old cracks. The inside is cloudy, with an empty dark space in the center.'),('amber-crack','こはく：ひびが入る','The same large piece of amber, now covered with deep bright cracks, strong light leaking out from the cracks.'),('amber-shards','こはく：破片','Twelve separate sharp shards of broken translucent amber of different sizes, neatly spread out with clear space between them, none overlapping.')]:
    item(i,ja,'正方形 1:1（1400×1400 以上）',f'Square 1:1 illustration. {STYLE}\n\n{p} Nothing touches the edges of the picture.\n\nBackground: completely flat, plain medium grey (#808080). No shadow.\nAccent color: warm amber gold.\n{COMMON}','ガチャ')
sec('F. 題名の絵（1枚）','題名の画面と、Xでリンクを貼ったときの画像に使います。Aの絵が決まってから、シャコ・スズメバチ・モルフォチョウの絵を見本に添付して頼んでください。題名の文字はこちらで入れます。')
item('title','題名の絵','横 16:9（2560×1440 以上）',f'Wide 16:9 key visual. {STYLE.replace(" Use the reference only for the style: do not copy its person, pose or creature.", "")}\n\nThe three characters from the attached images stand together in a powerful low-angle group shot: the red-haired mantis shrimp boxer in the center with his giant fist toward the viewer, the hornet karate master at the right, the blue butterfly woman at the far right. Keep their faces, hair, shells and colors exactly the same as in the attached images. Behind them the huge dark silhouettes of the three creatures.\n\nThe left third of the picture is darker and calmer for a title, but still painted. {FULL}\n{COMMON}','題名／リンク画像')
head=f'''# メタモルフォーマーズ　Museへの依頼（全{n}枚）

## 渡し方

1. **気に入ったシャコの絵を、見本としてかならず添付**してください。絵柄がそろいます。
2. まとめて頼むときは、このファイルを渡して、下の「最初に伝える文」を貼ってください。
3. 1枚ずつ頼むときは、番号の下の英文を、そのまま貼ってください。1つだけで全部伝わるように書いてあります。
4. できた絵は、番号の順に送ってもらえれば、切り抜きと組みこみはこちらでします。ファイル名は変わっていても大丈夫です。

**順番のおすすめ**：A（12枚）→ C・D（7枚）→ B・E（16枚）→ F（1枚）。Aは、まず2枚ほど頼んで、絵柄がシャコとそろうか見てから残りを頼むと、やり直しが減ります。

### 最初に伝える文

```
Please create the {n} illustrations listed in this file. The attached image is my style reference: match its art style, linework, contrast and level of detail in every picture. Create each numbered item as a separate image, one by one, in order. Follow the aspect ratio written in each item. Do not combine items into one picture. Start with items 01 and 02, show them to me, and wait for my OK before you continue.
```

## もらった絵を見るときの目安

- 顔と両目がはっきり見える（目を光らせる演出に使います）
- 手前に大きく突き出した部分がある（一撃の場面で、こちらへ迫ってきます）
- 指の数がおかしくない
- 黒い四角や、文字が入っていない
- B・C・Eは、背景が無地の灰色になっている

「ここがちがう」という絵は、そのまま送ってください。直しの英文を書きます。
'''
t=head+'\n'.join(o)
import sys; open(sys.argv[1],'w').write(t); print(n,len(t))
