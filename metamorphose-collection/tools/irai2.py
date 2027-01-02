# 追加の依頼ファイルを書き出す：python3 tools/irai2.py "tools/Muse依頼2.md"
import sys
STY='Japanese seinen manga style, extremely detailed ink linework, dramatic cross-hatching, heavy black shadows, strong rim light, high contrast. Mostly black, white and dark grey ink; color only for the accent colors and glowing effects. Exactly the same art style as the attached image.'
NO='One single picture, not a collage, not split into panels. No text, no letters, no sound-effect letters, no logo, no frame, no blood, no gore. Original design. Paint to all four edges, no empty black areas.'
FOE='THE ENEMY: a giant humanoid empty shell, bone-white cracked plates over black hollow joints, skull-like mask, glowing orange eyes, spikes on head and shoulders, exactly as in the second attached image. It is completely hollow inside: when it breaks, only white plates, dust and darkness come out.'
# id, 名前, 番号, 差し色, 放つ, 決まる
C=[
('00','shako','モンハナシャコ','orange and turquoise','He throws one straight punch in deep water. The enormous shell fist fills the lower half of the picture, the water around it boils and tears open into a tunnel of white bubbles.','The punch has already landed. A flash of light like a small sun and a huge ring-shaped shock wave go through the chest of the giant, and its whole body bursts backwards into white plates. The man is small in the foreground, seen from behind, fist still extended.'),
('01','bee','オオスズメバチ','orange-yellow','He dives from the sky with his wings beating, leaving many afterimages. Hundreds of glowing orange stinger strikes rain down toward the viewer like needles.','He has already landed and stands calmly with his back to the giant, one fist lowered. Behind him the giant is pierced by hundreds of glowing orange holes and falls apart.'),
('02','gomi','ミイデラゴミムシ','yellow and hot orange','He presses both palms together in front of his grinning face. Two boiling liquids mix between his hands and start to shine blindingly.','A colossal boiling explosion shoots from his palms like a cannon and swallows the giant, which breaks apart inside the white-hot blast. His hair and shell are blown back.'),
('03','kuro','クロカタゾウムシ','cold steel blue','The giant swings its huge fist down at him from above. He stands still with folded arms, does not look up, does not dodge.','The fist of the giant hits his shoulder and it is the fist that shatters. Cracks run up the arm of the giant through its whole body, plates fly everywhere. He stands exactly as before, bored, not a scratch.'),
('04','hera','ヘラクレスオオカブト','gold','His two gigantic black beetle horns close around the waist of the giant from both sides like a pincer and begin to lift it off the ground.','He has thrown the giant high into the sky above the jungle. Seen from below: his horn arms are raised, the giant breaks into pieces in front of the sun.'),
('05','mor','モルフォチョウ','glowing metallic blue','The fist of the giant passes straight through her body, and she dissolves into thousands of glowing blue butterflies, smiling.','The butterflies cover the giant completely in a blue whirlwind and it crumbles into dust. She re-forms from butterflies in the foreground, looking away.'),
('06','eel','デンキウナギ','electric yellow','He touches the wet ground with one hand, bored. Lightning runs across the black water in all directions toward the viewer.','A gigantic pillar of lightning in the shape of an electric eel rises under the giant and swallows it. The shell glows from the inside and bursts. He is a small dark silhouette in the foreground.'),
('07','bat','サバクトビバッタ','yellow','He crouches with his huge locust legs, the desert floor cracks and explodes under him, a moment before the jump, seen from very low.','He falls from in front of a giant full moon, heel first, straight down. The giant below is split and crushed, a ring of sand explodes outward.'),
('08','ari','サハラギンアリ','silver and ice blue','She runs so fast that the whole world is frozen: grains of sand hang still in the air, one long silver line of light follows her blade.','She stands with her back to the giant, sliding the blade back along her forearm. Behind her, dozens of thin straight silver cuts appear on the giant and its body slides apart into clean pieces.'),
('09','kiri','キリアツメゴミムシダマシ','clear aqua','Morning fog spirals from all sides toward the tip of his raised finger and gathers into one single shining drop of water.','A hair-thin, perfectly straight jet of water cuts across the whole picture diagonally. The giant behind it is cut cleanly in two, water drops hang in the air like jewels.'),
('10','tako','ヒョウモンダコ','glowing neon blue','Huge octopus arms burst out of his back and wrap around the giant. He smiles and waves one finger.','Hundreds of blue rings light up at once on the arms and on the body of the giant. The giant freezes, turns dark and breaks apart in his embrace.'),
('11','kura','ベニクラゲ','rose red','She has been hit and is breaking into glowing red drops, but she is laughing, and clock-like rings of light around her begin to turn backwards.','She is reborn, floating inside a huge shining jellyfish. In front of her the giant grows younger and smaller, its plates flying off backwards one by one, until only a small egg of light is left.'),
('12','kuma','クマムシ','warm gold','He sleeps curled up in a ball in the middle of a sea of fire, falling meteors and ice storms, completely calm.','Everything is over. He stretches and yawns in a silent, frozen, moonlit wasteland. Behind him the giant has weathered into sand like an ancient ruin and is crumbling in the wind.'),
]
o=[]; n=0
def it(no,t,size,use,body):
    global n; n+=1; o.append(f'### {no}. {t}\n\n大きさ：{size}　／　使うところ：{use}\n\n```\n{body}\n```\n')
def sec(t,d): o.append(f'\n---\n\n## {t}\n\n{d}\n')
sec('S. 技の発動シーン（26枚）　★最優先','1体につき2枚です。**1＝技を放つ瞬間、2＝決まった瞬間。** ゲームでは、この2枚を切りかえるだけで技の場面になります。\n\n添付するもの：その人物のカードの絵（前にもらった同じ番号の絵）と、敵の絵 `26-foe-stand.jpg`')
for no,i,ja,ac,a,b in C:
    for k,(lab,x) in enumerate((('放つ',a),('決まる',b)),1):
        foe = FOE+'\n\n' if ('giant' in x) else ''
        it(f'S{no}-{k}',f'{ja}　{lab}','縦 9:16（1080×1920 以上）','技の場面',f'''Vertical 9:16 full-page action illustration. {STY}

THE CHARACTER: exactly the same person as in the first attached image: same face, same hair, same shell armor, same colors. A different pose and camera angle from the attached image.

SCENE: {x}

{foe}CAMERA: cinematic, very dynamic, strong perspective, speed lines drawn in ink. Important things stay in the central 80 percent of the picture. The top 15 percent is simpler.
Accent colors: {ac}.
{NO}''')
sec('H. 変身する前の姿（13枚）　★つぎに大事','長押しで覚醒するとき、「ふつうの人間」から「覚醒した姿」へ切りかわるようにします。**カードの絵と、顔・姿勢・大きさ・位置がぴったり同じ**であることが大事です。文は全員共通なので、**カードの絵を1枚ずつ添付して、同じ文をくり返し送ってください。**')
it('H00〜H12','変身する前の姿（全員共通の文）','カードの絵と同じ 縦 4:5（1408×1760）','長押しの場面','''Edit the attached picture. Keep the person exactly where they are: same face, same hairstyle, same pose, same size, same position, same camera, same art style.

Change only this: the person is still an ordinary human. Remove all shell, armor, claws, spikes, antennae, wings, tentacles and glowing effects. Bare normal human hands. They wear a plain dark long-sleeved shirt. The eyes do not glow.
Remove the giant creature from the background. The background is a dark, quiet version of the same place.
One single picture. No text, no logo, no frame.'''); n+=12
sec('T. 縦の題名の絵（1枚）','スマホの題名の画面に使います。添付：前にもらった `36-title.jpg`')
it('T1','縦の題名の絵','縦 9:16（1080×1920 以上）','題名（スマホ）',f'''Vertical 9:16 key visual. Rebuild the attached wide picture as a tall poster. {STY}

The red-haired mantis shrimp boxer is in the center with his giant fist toward the viewer, the hornet karate master behind him at the left, the blue butterfly woman behind him at the right. Same faces, hair, shells and colors as in the attached picture. The giant mantis shrimp, hornet and butterfly rise above them.
The people are in the middle of the picture, from 30 to 75 percent of the height. The top 25 percent and the bottom 25 percent are darker and calmer, but still painted.
{NO}''')
sec('P. 技のシーンの横長版（26枚）　パソコン用','Sの絵が決まってからお願いします。Sの絵を1枚ずつ添付して、同じ文をくり返し送ってください。無くても、パソコンでは縦の絵をまん中に出して動きます。')
it('P00-1〜P12-2','技の横長版（全員共通の文）','横 16:9（1920×1080 以上）','技の場面（パソコン）','''Recreate the attached vertical picture as a wide 16:9 picture. Same moment, same characters, same faces and colors, same art style. Recompose it for a wide cinema screen: move the camera back or turn it, extend the scene to the left and right with painted background. Do not add borders and do not stretch the picture.
One single picture. No text, no logo, no frame, no blood.'''); n+=25
sec('R. 珍しさで色が変わるこはく（3枚）','添付：前にもらった `34-amber-crack.jpg`。同じ形で、色だけちがうものです。')
for no,t,c in (('R4','★4　赤いこはく','deep crimson red with hot pink light in the cracks'),('R5','★5　青いこはく','deep sapphire blue with ice-white light in the cracks'),('R6','★6　虹色のこはく','pearl white with aurora rainbow light in the cracks')): it(no,t,'正方形 1:1（1400×1400 以上）','ガチャ',f'''Edit the attached picture. Keep the same stone, same shape, same size, same position, same cracks, same art style. Change only the color: {c}.
Background: completely flat, plain medium grey (#808080). No shadow, no text.''')
sec('X. こはくが割れた瞬間の背景（4枚）','生き物が飛び出すときの、うしろの絵です。')
for no,t,c in (('X3','★3','warm amber gold, a strong burst of light and sharp ink speed lines'),('X4','★4','crimson red, a violent burst of light, thick ink splashes and speed lines'),('X5','★5','sapphire blue and white gold, a gigantic burst of light, lightning and flying ink'),('X6','★6','black sky with aurora rainbow light, a divine, overwhelming burst like the birth of a star')): it(no,f'{t}の背景','正方形 1:1（1600×1600 以上）','ガチャ',f'''Square 1:1 background illustration. {STY}

An explosion of light seen from the front, everything flies outward from the exact center of the picture toward the viewer. Color: {c}. The center is the brightest place. No people, no creatures, no stones.
{NO}''')
sec('K. カードのうら面（1枚）','図鑑の「まだ見つけていない」カードと、カードをめくる演出に使います。')
it('K1','カードのうら面','縦 4:5（1080×1350 以上）','図鑑・結果',f'''Vertical 4:5 trading card back, perfectly symmetrical. {STY}

Black background with an engraved ornament: one large piece of glowing amber in the center, with a human eye-like light inside, surrounded by insect wings, beetle horns, feelers, tentacles and claws arranged like a royal emblem. Thin gold lines run along the border. Colors: black, dark gold, a little vermilion red.
One single picture, straight front view of the flat design, filling the whole picture. No text, no letters, no numbers, no logo.''')
sec('F. カードのわく（4枚）','まん中は切り抜いて、下に人物の絵を重ねます。')
for no,t,c in (('F3','★3　銅','dark bronze and copper, simple'),('F4','★4　銀','polished silver with fine engraving'),('F5','★5　金','rich gold with luxurious engraving of wings and horns'),('F6','★6　虹','pearl and opal with shining rainbow reflections, the most luxurious')): it(no,t,'縦 4:5（1080×1350 以上）','カード',f'''Vertical 4:5 ornamental frame for a trading card, straight front view, perfectly symmetrical. {c}. Thin: the frame uses only the outer 4 percent of the picture on every side, a little thicker ornaments in the four corners. Insect-like shapes: shell segments, feelers, thorns. Detailed ink-and-metal rendering.
The whole inside of the frame is completely flat, plain medium grey (#808080), empty. No text, no gems with letters, no logo.''')
sec('Z. 図鑑コンプリートの絵（1枚）','13種すべてを見つけた人だけに見せる、ごほうびの絵です。添付：カードの絵13枚（多すぎるときは、5〜6枚ずつでも大丈夫です）')
it('Z1','全員集合','横 16:9（2560×1440 以上）','図鑑コンプリート',f'''Wide 16:9 group illustration. {STY}

All the characters from the attached images stand together on a hill made of broken white shells, at sunrise after a great battle, seen from a low angle. Keep every face, hairstyle, shell and color exactly as in the attached images. Each person has a different pose: standing, sitting, leaning, floating, arms folded, sleeping. Above them, the giant silhouettes of their creatures in the clouds. The mood is calm and proud.
{NO}''')
head=f'''# メタモルフォーゼコレクション　Museへの追加の依頼（全{n}枚）

前にもらった36枚は、すべてゲームに入りました。これは、**まだ無い素材を全部洗い出したもの**です。

| 順番 | 素材 | 枚数 | 無いとどうなるか |
|---|---|---|---|
| 1 | **S　技の発動シーン** | 26 | いまは、敵の絵3枚で全員同じ場面になっている |
| 2 | **H　変身する前の姿** | 13 | いまは、覚醒した姿が闇の中から出てくる |
| 3 | **T　縦の題名の絵** | 1 | いまは、スマホの題名はシャコの絵 |
| 4 | P　技の横長版（パソコン用） | 26 | 縦の絵をまん中に出す |
| 5 | R・X　ガチャの色ちがいと背景 | 7 | いまは、色をプログラムで変えている |
| 6 | K・F　カードのうら面とわく | 5 | いまは、細い金属の線だけ |
| 7 | Z　コンプリートの絵 | 1 | ごほうびの絵が無い |

**1〜3の40枚がそろえば完成形です。** 4〜7は、あると豪華になるものです。

## 渡し方

1. 添付する絵は、それぞれの見出しに書いてあります。**人物の絵は、かならずその人のカードの絵を添付**してください（顔をそろえるため）。
2. 1枚ずつ、番号の下の英文をそのまま貼ってください。まとめて頼むときは、下の文を最初に貼ります。
3. HとPは、全員同じ文です。添付する絵だけを変えて、くり返してください。
4. できた順に送ってもらえれば、こちらで入れます。ファイル名に番号（S01-1 など）が入っていると早く進みます。

```
Please create the illustrations listed in this file, one separate image per item, in the order of the item numbers. I will attach the reference pictures. The numbers 00 to 12 are the same characters as in the card pictures you made before: always keep the same face, hair, shell and colors. Every action scene must have a different camera angle and composition. Name each image with its item number. Start with S00-1 and S00-2, show them to me, and wait for my OK before you continue.
```

番号：'''+'、'.join(f'{c[0]} {c[2]}' for c in C)+'\n'
open(sys.argv[1],'w').write(head+'\n'.join(o)); print(n)
