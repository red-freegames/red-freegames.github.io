# 依頼ファイルを書き出す：python3 tools/irai.py tools/Muse依頼.md
# (id, 名前, 生き物, 差し色, 目の色, 人物, 構図の番号, 姿, 生き物の動き, 背景)
C=[
('bee', 'オオスズメバチ', 'Asian giant hornet (Vespa mandarinia)', 'orange-yellow', 'amber orange', 'a calm, heavily built man in his 40s, a veteran karate master with a thick neck and very short black hair greying at the temples, stern quiet face', 4, 'Seen from behind on the right side of the picture, he stands in a quiet karate stance and turns his head to look back over his shoulder with a cold, calm stare at the viewer. His broad back is covered with orange and black banded hornet shell, four long veined transparent wings hang half open, and a long venomous stinger grows from the back of his lowered fist.', 'the hornet with huge mandibles open, wings spread, stinger curled forward', 'a dark Japanese forest of huge cedar trees, torn leaves flying in the wind'),
('gomi', 'ミイデラゴミムシ', 'bombardier beetle (Pheropsophus jessoensis)', 'yellow and dark brown', 'hot orange', 'a wild, stocky man in his late 30s with messy brown hair, a scar across the nose and a dangerous grin', 1, 'Both open palms are thrust at the viewer, one high and one low. A round nozzle-like opening in each palm sprays a different boiling liquid; the two jets collide and explode. Yellow and brown spotted beetle shell on shoulders and arms.', 'the beetle with its abdomen raised, firing a cloud of boiling spray', 'explosion smoke, sparks and steam'),
('kuro', 'クロカタゾウムシ', 'black hard weevil (Pachyrhynchus infernalis)', 'jet black with cold steel-blue highlights', 'icy white-blue', 'a gigantic, broad-shouldered man in his 30s with slicked-back black hair, narrow eyes and an unimpressed face', 2, 'He stands perfectly still with his arms folded and feet planted wide, like a fortress, bored. Smooth, swollen, mirror-polished black shell covers him from neck to feet. Weapons and rocks that hit him shatter into pieces.', 'the weevil seen from the front, round glossy black body, long snout pointing at the viewer', 'shattered stone and dust in the air'),
('hera', 'ヘラクレスオオカブト', 'Hercules beetle (Dynastes hercules)', 'gold and black', 'golden yellow', 'a powerful tanned man in his 30s with short golden hair and a confident smirk', 3, 'He sits like a king on a throne of broken giant trees, legs apart, leaning forward, resting one elbow on his knee. Both forearms have become enormous black beetle horns; one is planted in the ground beside him, the other lies across his knee. Olive-gold spotted shell on chest, shoulders and legs.', 'the Hercules beetle rearing up with its huge upper and lower horns wide open', 'broken jungle trees and flying splinters of the Amazon'),
('mor', 'モルフォチョウ', 'blue morpho butterfly (Morpho)', 'metallic blue', 'bright sky blue', 'an elegant, mysterious woman in her 30s with long indigo hair and a faint cold smile', 4, 'Seen from behind on the right side of the picture, she walks away and looks back over her shoulder with a faint smile. Huge metallic blue wings open from her back, and one side of her body is already breaking apart into a swarm of glowing blue butterflies. Dark elegant fitted armor made of wing scales, fully clothed.', 'a gigantic morpho butterfly with wings fully open, eye spots visible', 'dark misty rainforest with hundreds of blue butterflies'),
('eel', 'デンキウナギ', 'electric eel (Electrophorus electricus)', 'electric yellow and dark olive', 'electric yellow', 'a thin, gloomy man in his late 20s with messy wavy dark olive hair around his face, tired eyes and dark circles', 3, 'He sits slouched on a black river rock, one knee up, one arm hanging over the knee, chin low, looking up at the viewer from under his hair. Blinding lightning drips from his long fingers into the water. Smooth wet olive eel skin with glowing organs along arms and neck.', 'a huge electric eel coiling behind him, mouth open, body wrapped in lightning', 'black river water with lightning running across the surface'),
('bat', 'サバクトビバッタ', 'desert locust (Schistocerca gregaria)', 'yellow and black-brown', 'amber', 'a lean, dark-skinned Muay Thai fighter in his 20s with short black locs and a focused face', 5, 'He flies through the air in a flying knee strike seen from the side and slightly below, whole body stretched along the diagonal, fists in guard. His legs are huge spiked locust legs. Yellow locust shell with black markings on legs, shoulders and forearms, long narrow wings open.', 'a gigantic desert locust in mid-leap, hind legs unfolding, wings open', 'a full moon, very close and huge, above a dark desert far below'),
('ari', 'サハラギンアリ', 'Saharan silver ant (Cataglyphis bombycina)', 'silver and steel blue', 'pale ice blue', 'an athletic woman in her late 20s with short silver hair blown back and a cool half-smile', 5, 'She sprints extremely low to the ground, whole body stretched along the diagonal, hair blown back, a long curved blade growing from each forearm and trailing behind her. Mirror-like silver shell covered with fine shining hairs, fully armored.', 'the silver ant with long legs and open curved jaws, charging', 'sand exploding from speed, long razor-sharp light trails in the desert'),
('kiri', 'キリアツメゴミムシダマシ', 'fog-basking beetle (Onymacris unguicularis)', 'black with clear water blue', 'clear aqua', 'a slender, quiet man in his 30s with straight black hair to the jaw, sleepy cold eyes', 1, 'He stands side-on with one arm stretched toward the viewer, index finger pointing. A single perfect water drop at the fingertip fires a hair-thin water jet past the viewer. Matte black ridged beetle shell covered in tiny water droplets.', 'the beetle doing a headstand on a dune, back covered in water droplets', 'morning fog over the Namib desert, thin blades of water slicing the air'),
('tako', 'ヒョウモンダコ', 'blue-ringed octopus (Hapalochlaena)', 'ochre with glowing neon blue rings', 'neon blue', 'a cheerful, handsome man in his 20s with curly brown hair and a friendly smile that feels dangerous', 2, 'He stands relaxed with one hand in his pocket and the other hand raised in a friendly wave, head slightly tilted. Eight thick octopus arms with suckers grow from his back and spread out on both sides like a halo. Glowing blue rings light up all over his skin.', 'a giant blue-ringed octopus, arms spread like a halo, rings glowing', 'dark tropical sea, bubbles, faint blue light'),
('kura', 'ベニクラゲ', 'immortal jellyfish (Turritopsis dohrnii)', 'translucent pink and crimson', 'rose red', 'a clearly adult woman in her mid 20s with pale pink hair floating in water and a carefree smile', 5, 'She drifts weightlessly through the water, whole body curved along the diagonal, arms open, looking at the viewer over her raised shoulder, a small glowing red core floating above one palm. A translucent jellyfish bell forms a hood and mantle, dozens of thin tentacles stream behind her. Fitted dark suit, fully clothed.', 'a gigantic translucent jellyfish with a glowing crimson core and long tentacles', 'deep sea, broken clock-like ripples of light flowing backwards'),
('kuma', 'クマムシ', 'tardigrade, water bear (Tardigrada)', 'sandy brown with warm highlights', 'warm gold', 'a big, soft-looking but powerful man in his 30s with fluffy brown hair, with a sleepy, carefree face', 3, 'He sits cross-legged and slouching on a floating rock, cheek resting on one huge clawed paw, half asleep. Thick wrinkled segmented tardigrade armor covers his whole body. Meteors break to pieces on his shoulders and he does not care.', 'a colossal tardigrade floating behind him, round mouth, eight clawed legs', 'outer space, burning meteors, ice and flames at the same time'),
]
# 女性版。(id, 人物, 構図の番号, 姿)。上の男性とは、かならず別の構図にする
W=[
('shako','a fierce, athletic woman boxer in her 20s with a short wild red undercut hairstyle and a confident stare','bright turquoise',2,'She stands tall with feet apart and both arms lowered, her enormous rounded shell fists hanging at her sides, steam and tiny bubbles rising from the knuckles, chin slightly raised. Iridescent green, red and blue mantis shrimp shell covers shoulders, arms and legs, long antennae sweep back from her hair.'),
('bee','a dignified woman in her 40s, a karate master with black hair tied in a tight high knot and a sharp quiet gaze','amber orange',5,'She dives from the sky, whole body stretched along the diagonal, one leg extended in a flying kick, long venomous stingers on both fists. Orange and black banded hornet shell over a dark karate-like armor, four transparent wings beating.'),
('gomi','a mischievous woman in her 30s with messy short brown hair, round goggles pushed up on her forehead and a dangerous grin','hot orange',3,'She sits on a pile of smoking rubble with one leg crossed over the other, leaning back, and lets two different glowing liquids drip from her two open palms, about to mix them. Yellow and brown spotted beetle shell on shoulders, arms and boots.'),
('kuro','a tall, powerfully built woman in her 30s with a sleek black bob and an unimpressed face','icy white-blue',4,'Seen from behind on the right side of the picture, she looks back over her shoulder, completely unhurt, while swords and rocks break against her back. Her back is one huge smooth mirror-polished black shell.'),
('hera','a muscular, proud woman in her 30s with long wavy golden hair and a fearless smile','golden yellow',2,'She stands with feet planted wide. Both forearms have become enormous black beetle horns; one rests on her shoulder like a great sword, the other is stuck into the ground. Olive-gold spotted shell on chest, shoulders and legs.'),
('eel','a pale, gloomy woman in her late 20s with very long wet dark olive hair around her face and tired eyes with dark circles','electric yellow',1,'She leans forward lazily and stretches one long-fingered hand toward the viewer, blinding lightning leaping between the fingers. Smooth wet olive eel skin with glowing organs along arms and neck, dark fitted suit.'),
('bat','a lean, dark-skinned woman Muay Thai fighter in her 20s with long black braids and a focused face','amber',3,'She squats on top of a rock like a runner before the start, elbows on her knees, wrapped fists together, huge spiked locust legs folded and ready to explode upward. Yellow locust shell with black markings, long narrow wings folded on her back.'),
('kiri','a slender, quiet woman in her 30s with long straight black hair and sleepy cold eyes','clear aqua',4,'Seen from behind on the right side of the picture, she looks back over her shoulder. Her ridged matte black beetle back is covered in thousands of shining water droplets, and one raised fingertip collects them into a single floating drop.'),
('tako','a charming woman in her 20s with short curly brown hair and a sweet smile that feels dangerous','neon blue',3,'She sits elegantly on a throne made of her own thick octopus arms, legs crossed, cheek resting on one hand. Glowing blue rings light up all over her skin and the arms. Dark fitted diving suit, fully clothed.'),
('kuma','a big, strong, soft-looking woman in her 30s with fluffy brown hair and a sleepy carefree face','warm gold',5,'She floats weightlessly on her side in space as if taking a nap, whole body along the diagonal, one arm under her head, huge clawed paws. Thick wrinkled segmented tardigrade armor covers her whole body. Meteors break to pieces on her and she does not care.'),
]
# 5つの構図
P={
1:('迫る','上半身。手がこちらへ大きく突き出す',
 'CLOSE-UP ATTACK. Waist-up, wide-angle lens, extreme foreshortening: the hand comes straight at the viewer and is much larger than the head.',
 'fills the upper left behind the person','The upper right and lower right are calmer and darker'),
2:('仁王立ち','足先まで見える全身。下から見上げる',
 'FULL BODY STANDING. The whole body is visible from head to feet, standing upright in the center, seen from a very low camera near the ground. The person takes up about two thirds of the picture height. No hand or fist comes toward the viewer.',
 'rises directly behind and above the person, symmetrical, like a guardian spirit, twice as tall as the person','The upper left corner and the ground at the bottom are calmer and darker'),
3:('座る','全身。腰をおろして、こちらを見すえる',
 'FULL BODY SITTING. The whole seated body is visible, including the legs and feet, placed in the lower left two thirds of the picture, camera at knee height. Heavy, calm and threatening mood. No hand or fist comes toward the viewer.',
 'crouches right behind the seat and leans its huge head over the person from the upper right','The upper left corner and the lower right corner are calmer and darker'),
4:('振り向き','背中を見せて、肩ごしにこちらを見る',
 'BACK VIEW. The person is seen from behind, from the head to the knees, standing on the right side of the picture. The back is the main attraction of the picture. The head is turned back over the shoulder far enough that the face is clearly visible in three-quarter view.',
 'stands farther away on the left side, facing the viewer, its huge face looking past the person','The upper left corner and the lower left corner are calmer and darker'),
5:('宙を舞う','全身。ななめに画面を横切る',
 'FULL BODY IN MOTION. The whole body is visible, crossing the picture on a strong diagonal from the lower left to the upper right, the camera tilted. The feet do not touch the ground, or only barely. Strong feeling of speed or floating.',
 'moves in the same direction behind the person, larger, parallel to the same diagonal','The upper left corner and the lower right corner are calmer and darker'),
}
STYLE='''Japanese seinen manga style, extremely detailed ink linework, dramatic cross-hatching, heavy black shadows, strong rim light, high contrast, sharp and powerful. Mostly black, white and dark grey ink; color is used only for the accent colors and for iridescent shine on the shell. Same art style, same rendering and same level of detail as the attached reference image. Use the reference only for the style: do not copy its person, pose, camera angle, composition or creature.'''
COMMON='''One single picture, not a collage, not split into panels. Original design. Do not imitate any existing manga, anime or game character. No text, no letters, no logo, no signature, no frame, no blood, no gore.'''
FULL='''Paint the whole picture to all four edges. Do not leave any empty black rectangle or blank area.'''
o=[]; n=0
def item(id_,ja,size,body,use,label=None):
    global n
    if label is None: n+=1; label=f'{n:02d}'
    o.append(f'### {label}. {ja}\n\nファイル名：`{label}-{id_}`　／　大きさ：{size}　／　使うところ：{use}\n\n```\n{body}\n```\n')
def sec(t,d): o.append(f'\n---\n\n## {t}\n\n{d}\n')
def person(label,i,ja,en,ac,gl,who,pat,pose,back,bg):
    t,_,frame,where,calm=P[pat]
    eyes='One eye is closed, the other is half open and glows warm gold.' if i=='kuma' else f'Both eyes are clearly visible and glow {gl}.'
    item(i if label is None else i+'-woman',f'{ja}　【構図{pat}：{t}】','縦 4:5（1408×1760 以上）',f'''Vertical 4:5 illustration.

COMPOSITION (most important): {frame}

STYLE: {STYLE}

PERSON: {who}, clearly an adult, transformed with the power of the {en}. The shell or skin of the creature grows naturally out of the body, it is not a costume. {pose} The face is fully visible and never covered. {eyes} Correct human anatomy, correct fingers.

CREATURE: a gigantic, anatomically accurate {en} {where}: {back}. It is darker than the person, so the person stands out.

BACKGROUND: {bg}. {calm}, but still painted.

Accent colors: {ac}. Head, antennae, hands and feet that belong to this composition stay inside the picture. {FULL}
{COMMON}''','カード／覚醒／一撃',label)
sec('A. 覚醒した姿（12枚）　★最優先','カード・題名・覚醒の場面・一撃に使います。**この12枚がそろえば、全13種が新しい見た目になります。**')
for i,ja,en,ac,gl,man,pat,pose,back,bg in C: person(None,i,ja,en,ac,gl,man,pat,pose,back,bg)
sec(f'A-2. 女性版（{len(W)}枚）','男性だけだった生き物の、女性の姿です。同じ生き物の男性版とは、べつの構図にしてあります。モルフォチョウ・サハラギンアリ・ベニクラゲは、Aがもともと女性です。')
SH=('shako','モンハナシャコ','peacock mantis shrimp (Odontodactylus scyllarus)','green, red and blue iridescence','','',0,'','club arms raised, stalked eyes up, tail fan open','dark tropical sea, swirling water and boiling bubbles')
D={c[0]:c for c in [SH]+C}
for k,(i,who,gl,pat,pose) in enumerate(W,1):
    c=D[i]; person(f'W{k:02d}',i,c[1]+'（女性）',c[2],c[3],gl,who,pat,pose,c[8],c[9])
sec('B. 生き物だけの絵（13枚）','こはくを割って中から出てくる場面と、図鑑に使います。背景は切り抜くので、かならず無地の灰色にしてください。')
B=[('shako','モンハナシャコ','peacock mantis shrimp (Odontodactylus scyllarus)','green, red and blue iridescence','club arms raised, stalked eyes up, tail fan open')]+[(i,ja,en,ac,back) for i,ja,en,ac,gl,man,pat,pose,back,bg in C]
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
item('title','題名の絵','横 16:9（2560×1440 以上）',f'Wide 16:9 key visual. {STYLE.replace(" Use the reference only for the style: do not copy its person, pose, camera angle, composition or creature.", "")}\n\nThe three characters from the attached images stand together in a powerful low-angle group shot: the red-haired mantis shrimp boxer in the center with his giant fist toward the viewer, the hornet karate master at the right, the blue butterfly woman at the far right. Keep their faces, hair, shells and colors exactly the same as in the attached images. Behind them the huge dark silhouettes of the three creatures.\n\nThe left third of the picture is darker and calmer for a title, but still painted. {FULL}\n{COMMON}','題名／リンク画像')
T=n+len(W)
nm=lambda q,l: '、'.join(l) or '―'
rows=''.join(f"| **{q}. {P[q][0]}** | {P[q][1]} | {nm(q,[c[1] for c in C if c[6]==q]+(['モンハナシャコ（完成）'] if q==1 else []))} | {nm(q,[D[w[0]][1] for w in W if w[3]==q])} |\n" for q in P)
head=f'''# メタモルフォーゼコレクション　Museへの依頼（全{T}枚）

## 5つの構図

| 構図 | どんな絵か | Aの生き物 | 女性版（A-2） |
|---|---|---|---|
{rows}
モルフォチョウ・サハラギンアリ・ベニクラゲは、Aがもともと女性です。

## 渡し方

1. 見本には、シャコの絵そのものではなく、**`絵柄の見本.jpg` を添付**してください。シャコの絵をそのまま渡すと、構図まで同じになりやすいためです。
2. まとめて頼むときは、このファイルを渡して、下の「最初に伝える文」を貼ってください。
3. 1枚ずつ頼むときは、番号の下の英文を、そのまま貼ってください。1つだけで全部伝わるように書いてあります。
4. できた絵は、できた順に送ってください。切り抜きと組みこみはこちらでします。ファイル名は変わっていても大丈夫です。

**順番のおすすめ**：A（12枚）→ A-2（{len(W)}枚）→ C・D（7枚）→ B・E（16枚）→ F（1枚）。

### 最初に伝える文

```
Please create the illustrations listed in this file, {T} in total. The attached image is a style sheet: match its linework, contrast, color use and level of detail in every picture, but never copy its composition, person or creature. Every character item has its own COMPOSITION paragraph (close-up attack, full body standing, sitting, back view, full body in motion). Follow it strictly: neighbouring pictures must not look alike. Create each item as a separate image and follow the aspect ratio written in each item. Do not combine items into one picture. Start with items 01, 03 and 04, show them to me, and wait for my OK before you continue.
```

### また同じ構図になってしまったとき

```
The composition is wrong. Redraw this item from zero with a different camera and pose. Follow its COMPOSITION paragraph exactly. Do not make a waist-up picture with a fist or hand toward the viewer.
```

（構図1の絵だけは、手を突き出すのが正解です）

'''+'''## もらった絵を見るときの目安

- 顔と両目がはっきり見える（目を光らせる演出に使います）
- 表の構図どおりになっている（構図2・3・5は足先まで、構図4は背中が見える）
- 指の数がおかしくない
- 黒い四角や、文字が入っていない
- B・C・Eは、背景が無地の灰色になっている

「ここがちがう」という絵は、そのまま送ってください。直しの英文を書きます。
'''
t=head+'\n'.join(o)
import sys; open(sys.argv[1],'w').write(t); print(T,len(t))
