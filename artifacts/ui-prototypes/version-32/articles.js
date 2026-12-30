/* πAI Lab website: the news articles that live on the site itself (/news/<id>/). Classic script, loaded after content.js by article.html only.
   One record per article; its card on the News page is the entry of the same id in content.js (date, kind, title, cover).
   To add an article: a record here, an entry with `page: '/news/<id>/'` in content.js, then tools/make-cjk-subset.mjs and the build.
   Text is an {en, zh} pair. In running text **x** is emphasis and [x](url) a link (https, or /news/<id>/ on this site). Block types (rendered by article.js):
     p text · h heading · ask a question set on its own line · figure images with labels · bars a bar chart (max, digits and unit default to 100, 2 and %) · terms name and description
     stats large numbers · topics small cards · table two columns · film · people · actions buttons · credits
     terms take cols: 2, 3 or 4 to stand as columns instead of a list
     story steps told beside one picture: each step has a heading (h section, t step), a body of blocks and a scene. The scene stays in view while its step is read:
       round image + meter · img · meter (a bars block) · margin two columns, yes and no · answers · process (index of the step; the first lists the names) */
(function () {
  function L(en, zh) { return { en: en, zh: zh }; }
  var P = window.PIAI;

  P.articles = [{
    id: 'ecdd',
    title: L('πAI Lab and six universities introduce ECDD,\nbringing image evidence into medical AI training', '⟦πAI Lab⟧ 与耶鲁、⟪苏黎世联邦理工⟫⟪等提出 ⟦ECDD⟧⟫\n⟪让医学 ⟦AI⟧⟫ ⟪根据影像证据⟫⟪调整判断⟫'),   // with its line break; the list keeps the title of content.js
    desc: L('ECDD, a training method for medical AI from πAI Lab and six universities, brings the effect of image evidence on a model’s judgment into training',
            'πAI Lab 与六所高校的研究者提出 ECDD，把影像证据对判断的影响纳入医学 AI 的模型训练'),
    cover: { src: 'assets/news/ecdd-cover.jpg', w: 1600, h: 900, inText: true,   // the story opens on the same photograph: the cover serves the share card only
      alt: L('The same retinal photograph before and after the circled region is covered', '同一张眼底照片，圈内区域遮挡前后的对照') },
    body: [
      { p: L('Researchers from **πAI Lab at the International Academy of Phronesis Medicine (Guangdong)**, Yale University, ETH Zurich and four other universities have introduced **ECDD**, a new method for training medical AI. It trains a small model on how a large model’s scores change once a lesion is covered. In question answering on retinal photographs, compared with conventional training, **the small model’s accuracy is almost unchanged, while its answers depend far more on the image region that contains the lesion.**',
             '**广东智慧医学国际研究院 πAI Lab** 与耶鲁大学、苏黎世联邦理工学院等六所高校的研究者共同提出了医学 AI 训练新方法 **ECDD**。团队用大模型在病灶遮挡前后的打分变化来训练小模型。在眼底照片问答中，与常规训练相比，**小模型的答题准确率几乎不变，作答时却更依赖病灶所在区域的图像信息。**') },
      { p: L('The π-HuB international big science programme (the Proteomic Navigator of the Human Body) studies changes in the proteome to understand how the human body moves from health to disease, and where intervention is possible. AI can help researchers find patterns in vast medical data. To gain new medical understanding from a model’s predictions, however, one question has to be settled first: **what evidence did the model rely on when it reached its judgment?**',
             '人体蛋白质组导航国际大科学计划（π-HuB）希望通过研究蛋白质组的变化，理解人体如何从健康走向疾病，进而寻找干预的机会。AI 可以帮助研究者从海量医学数据中发现规律。但如果我们希望从模型的预测中获得新的医学认识，就需要进一步弄清楚，**模型作出判断时，究竟依赖了哪些证据？**') },
      { story: [
        { h: L('Which part of the image does a correct answer need?', '答对一道题，⟪需要看图中的⟫⟪哪一部分？⟫'), scene: { round: { src: 'assets/news/ecdd-fundus-original.webp', w: 540, h: 540, label: L('Original', '原图'), alt: L('Retinal photograph with a lesion inside an orange circle', '眼底照片，橙色圈内有病灶') },
            meter: { title: L('Correct on the original image', '看原图，答对的题'), note: L('918 yes-or-no questions · Qwen-3B · mean of three training runs', '918 道判断题 · Qwen-3B · 三次训练的平均值'), bars: [{ label: '', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 81.55 }, { name: 'ECDD', value: 81.30, own: true }] }] } },
          body: [
            { p: L('Take this retinal photograph. The yellowish-white spots inside the orange circle are known in medicine as hard exudates. Asked whether there are hard exudates inside the circle, the correct answer is “yes”.',
             '以这张眼底照片为例。橙色圈里的黄白色斑点，医学上称为硬性渗出。问 AI 圈里有没有硬性渗出，正确答案是「有」。') },
            { p: L('There are similar spots outside the circle. A model that answers “yes” whenever it sees such spots would also get this question right. The researchers wanted to know: **with the region inside the circle covered, would the model still answer “yes”?**',
             '圈外也有同样的斑点。假如模型一看到斑点就答「有」，它也能拿到这一分。研究人员想知道，**遮住圈内区域，模型还会答「有」吗？**') },
            { p: L('The team marked different regions on 34 retinal photographs, giving 918 yes-or-no questions. They trained the same small model, Qwen-3B, with a conventional method (standard distillation) and with ECDD, three independent runs each. On the original images the mean accuracies were **81.55%** and **81.30%**.',
             '团队在 34 张眼底照片上圈出不同区域，得到 918 道判断题。他们用常规训练方法（标准蒸馏）和 ECDD 分别训练同一款小模型 Qwen-3B，每组独立训练三次。看原图时，两组的平均准确率分别为 **81.55%** 和 **81.30%**。') }
          ] },
        { t: L('With the lesion covered', '遮住病灶之后'), scene: { round: { src: 'assets/news/ecdd-fundus-masked.webp', w: 540, h: 540, label: L('Lesion covered', '遮住病灶'), alt: L('The same photograph with the circled region covered by a solid patch', '同一张照片，圈内区域被纯色色块盖住') },
            meter: { title: L('Right to wrong once the lesion is covered', '遮住病灶后，从答对变成答错的题'), note: L('381 questions with a lesion · Qwen-3B · mean of three training runs', '381 道有病灶的题 · Qwen-3B · 三次训练的平均值'), bars: [{ label: '', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 31.76 }, { name: 'ECDD', value: 62.38, own: true }] }] } },
          body: [
            { p: L('In **381** of these questions there is indeed a lesion inside the circle. The researchers covered that region with a solid patch and asked the same question again.',
             '其中有 **381 道题**，圈内确实有病灶。研究人员用纯色色块盖住圈内区域，再问同样的问题。') },
            { p: L('In how many of the 381 did the model answer “yes” on the original image and “no” once the region was covered? The mean was **31.76%** with standard distillation and **62.38%** with ECDD, nearly twice as high.',
             '在这 381 道题中，有多少题模型看原图时答「有」，遮挡后改答「没有」？标准蒸馏组平均为 **31.76%**，ECDD 组为 **62.38%**，接近前者的两倍。') },
            { p: L('The paper calls this share the **Evidence Dependency Rate (EDR)**. Answers are scored against the labels of the original image both before and after covering, so a change from “yes” to “no” counts as a change from right to wrong.',
             '论文把这一比例称为**证据依赖率（EDR）**。遮挡前后都按原图的标注判分，因此从「有」改答「没有」，就记为从答对变成答错。') }
          ] },
        { t: L('With the patch moved', '色块换个位置'), scene: { round: { src: 'assets/news/ecdd-fundus-shifted.webp', w: 540, h: 540, label: L('Patch moved at random', '随机移位'), alt: L('The same photograph with the patch moved outside the circle', '同一张照片，色块移到了圈外') },
            meter: { title: L('Right to wrong once the patch is moved', '随机移位后，从答对变成答错的题'), note: L('381 questions with a lesion · Qwen-3B · mean of three training runs', '381 道有病灶的题 · Qwen-3B · 三次训练的平均值'), bars: [{ label: '', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 4.72 }, { name: 'ECDD', value: 4.02, own: true }] }] } },
          body: [
            { p: L('If the ECDD model were simply more easily disturbed by a patch, a patch placed elsewhere should have a similar effect.',
             '如果只是 ECDD 组更容易受色块干扰，那么色块换个位置，应该也会有类似的效果。') },
            { p: L('The researchers moved a patch of the same size and shape to a random position and left the orange circle where it was. This time fewer than **5%** of answers changed from “yes” to “no” in either group. **Once the patch was moved, the gap between the two groups almost disappeared.**',
             '研究人员把大小、形状相同的色块移到随机位置，橙色圈留在原处。这一次，两组从「有」改答「没有」的比例都不到 **5%**。**遮挡的位置变了，两组之间的差距就几乎消失了。**') }
          ] }
      ] },
      { story: [
        { h: L('“Yes” both times, with different confidence', '两次都答「有」，把握却不一样'), scene: { margin: L('Original image', '看原图'), yes: 92, no: 22, say: L('“Yes” is far ahead: highly certain', '「有」大幅领先，把握很大') },
          body: [
            { p: L('The experiment above counts whether the model changes its answer. In training, the researchers were also interested in a finer change.',
             '上面的实验统计模型有没有改答案。训练时，研究人员还关心一种更细微的变化。') },
            { p: L('In the retinal experiment, the 32B model of the Qwen2.5-VL family guides the 3B model of the same family. For each question the large model gives a score to “yes” and a score to “no”. Standard distillation has the small model imitate the scores the large model gives on the original image.',
             '在眼底实验中，团队用 Qwen2.5-VL 系列的 32B 模型指导同系列的 3B 模型。大模型每次回答，都会分别给「有」和「没有」打分。标准蒸馏让小模型模仿大模型看原图时给出的分数。') }
          ] },
        { t: L('A narrower margin, less certainty', '分差缩小，把握变小'), scene: { margin: L('Lesion covered', '遮住病灶'), yes: 58, no: 48, say: L('“Yes” is slightly ahead: less certain', '「有」只领先一点点，把握变小') },
          body: [
            { p: L('Suppose “yes” scores far above “no” on the original image, and only slightly above it once the lesion is covered. The large model answers “yes” both times, but the margin has narrowed: the second time, it is much less certain.',
             '假设看原图时，「有」的分数远高于「没有」。遮住病灶后，「有」只领先一点点。大模型两次都答「有」，但分差缩小了，说明它第二次已经没那么有把握了。') },
            { p: L('Evidence-Conditioned Dependency Distillation (ECDD) uses the difference between these two sets of scores. From the questions with a lesion inside the circle, the researchers first select those the large model answers correctly on the original image and whose lead for “yes” narrows markedly once the region is covered.',
             '证据条件依赖蒸馏（ECDD）就利用了这两次打分的差别。研究人员先从圈内确有病灶的题里，挑出大模型看原图时答对、遮挡后「有」的领先幅度明显缩小的题。') },
            { p: L('For each selected question, the change in the large model’s margin determines how much the small model’s margin should narrow at the least. Training adds a penalty only when it narrows by less than that. **As long as the margin narrows enough, a small model that answers “yes” both times still meets the training target.**',
             '对每一道入选的题，团队根据大模型的分差变化，算出小模型的分差至少应该缩小多少。只有缩小的幅度不够，训练时才会额外扣分。**只要分差缩小得足够多，小模型两次都答「有」也能达到训练要求。**') }
          ] }
      ] },
      { figure: [{ src: 'assets/news/ecdd-distillation.webp', w: 1600, h: 676,
          alt: L('Left, standard distillation: the student imitates the teacher’s scores on the original image. Right, ECDD: the student also learns how the teacher’s score margin drops when visual evidence is absent',
                 '左为标准蒸馏：学生模型模仿教师模型看原图时的打分。右为 ECDD：学生模型还学习视觉证据缺失时教师模型分差的下降') }],
        caption: L('Standard distillation (left) and ECDD (right). Figure from the paper', '左为标准蒸馏，右为 ECDD') },
      { p: L('Once trained, the small model works from the original image alone. For hospitals that wish to process images on site, this means there is no need to deploy the large model as well, or to prepare a covered copy of every photograph.',
             '训练完成后，小模型只需看原图就能独立作答。对希望在院内处理影像的医院来说，这意味着无需同时部署大模型，也不用给每张照片另做一张遮挡图。') },
      { story: [
        { h: L('How much does one more covered image teach?', '多看一张遮挡图，能学到多少？'), scene: { meter: { title: L('Evidence Dependency Rate', '证据依赖率'), note: L('Lesion covered by a solid patch · 381 questions', '用纯色色块遮住病灶 · 381 道题'), bars: [{ label: '', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 31.76 }, { name: L('Paired distillation', '成对蒸馏'), value: 49.96 }, { name: 'ECDD', value: 62.38, own: true }] }] } },
          body: [
            { p: L('ECDD uses one covered image more than standard distillation. What if the small model also sees both images and imitates the large model’s scores on each, without being required to narrow its margin by a given amount?',
             '和标准蒸馏相比，ECDD 训练时多用了一张遮挡图。如果让小模型也看这两张图，分别模仿大模型的两次打分，却不要求分差缩小到一定程度，结果会怎样？') },
            { p: L('The team calls this paired distillation (Paired-KD). With the lesion covered by a solid patch, its Evidence Dependency Rate reaches **49.96%**. Simply seeing one covered image more, and imitating the large model’s scores on it, closes over half of the gap between standard distillation and ECDD.',
             '团队把这种方法称为成对蒸馏（Paired-KD）。用纯色色块遮住病灶时，成对蒸馏组的证据依赖率达到 **49.96%**。也就是说，让小模型多看一张遮挡图、模仿大模型在这张图上的打分，就已经缩小了标准蒸馏和 ECDD 之间一半以上的差距。') }
          ] },
        { t: L('A different way of covering', '换一种遮挡方式'), scene: { answers: L('The ECDD model on the same 16 questions', 'ECDD 模型回答同样的 16 道题'), rows: [[L('Original image', '看原图'), L('Yes', '有'), true], [L('Solid patch', '盖上纯色色块'), L('No', '没有')], [L('Inpainting', '换用图像修补'), L('Yes', '有'), true]] },
          body: [
            { p: L('The researchers then replaced the solid patch with image inpainting, which fills the lesion region with surrounding pixels.',
             '接着，研究人员把纯色色块换成了图像修补，用周围的像素填补病灶所在的区域。') },
            { p: L('In **16 questions** from 10 retinal photographs, the ECDD model answered “yes” on every original image, “no” whenever the solid patch was applied, and “yes” again when inpainting was used instead. The same pattern appeared in all three independent training runs.',
             '其中有 **16 道题**，来自 10 张眼底照片。看原图时，ECDD 模型在这 16 道题上都答「有」。盖上纯色色块，它一律改答「没有」。换用图像修补，它又全都答「有」。三次独立训练都出现了这个现象。') }
          ] },
        { t: L('All 381 questions', '再看全部 381 道题'), scene: { meter: { title: L('Evidence Dependency Rate', '证据依赖率'), note: L('381 questions · two ways of covering', '381 道题 · 两种遮挡方式'), bars: [{ label: L('Solid patch', '纯色色块'), rows: [{ name: L('Paired distillation', '成对蒸馏'), value: 49.96 }, { name: 'ECDD', value: 62.38, own: true }] }, { label: L('Inpainting', '图像修补'), rows: [{ name: L('Paired distillation', '成对蒸馏'), value: 52.84 }, { name: 'ECDD', value: 51.27, own: true }] }] } },
          body: [
            { p: L('Across all 381 questions, ECDD’s rate is about 12 percentage points above that of paired distillation with the solid patch. With inpainting, ECDD stands at **51.27%** and paired distillation at **52.84%**: less than 2 points apart, and in the opposite order.',
             '再看全部 381 道题。用纯色色块时，ECDD 组的证据依赖率比成对蒸馏组高约 12 个百分点。换成图像修补，ECDD 组为 **51.27%**，成对蒸馏组为 **52.84%**，两组相差不到 2 个百分点，顺序也变了。') },
            { p: L('Covering a lesion sometimes covers nearby tissue as well, and may leave a visible edge on the photograph. A changed answer alone does not show which detail caused it.',
             '遮挡一处病灶，有时会连同附近的组织一起遮住，还可能在照片上留下一圈明显的边缘。仅凭模型改了答案，还分不清究竟是哪处细节影响了它。') }
          ] }
      ] },
      { story: [
        { h: L('Does more dependence on the lesion mean finding it more accurately?', '更依赖⟪病灶所在的区域⟫，⟪就能找得更准吗？⟫'), scene: { meter: { title: L('Evidence Dependency Rate', '证据依赖率'), note: L('Is there a lesion inside the circle? · 381 questions', '判断圈里有没有病灶 · 381 道题'), bars: [{ label: 'Qwen-3B', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 31.76 }, { name: 'ECDD', value: 62.38, own: true }] }, { label: 'InternVL-2B', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 70.43 }, { name: 'ECDD', value: 76.20, own: true }] }] } },
          body: [
            { p: L('With another small model, InternVL-2B, deciding whether there is a lesion inside the circle, standard distillation already gives an Evidence Dependency Rate of **70.43%**. ECDD raises it to **76.20%**. The direction is the same as with Qwen; the size of the change is much smaller.',
             '换用另一款小模型 InternVL-2B 判断圈里有没有病灶，标准蒸馏组的证据依赖率已经有 **70.43%**。用 ECDD 训练后，这一比例升到 **76.20%**。变化方向和 Qwen 一致，幅度却小得多。') }
          ] },
        { t: L('Locating the lesion', '定位病灶'), scene: { meter: { title: L('Accuracy in locating the lesion', '定位病灶的准确率'), note: L('One of four regions, on the original image', '看原图，从四个区域中选一个'), bars: [{ label: 'Qwen-3B', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 73.78 }, { name: 'ECDD', value: 70.44, own: true }] }, { label: 'InternVL-2B', rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 72.56 }, { name: 'ECDD', value: 74.33, own: true }] }] } },
          body: [
            { p: L('The team also showed the models four regions of the same photograph and asked which one contains the lesion. In testing, they covered the region of the correct option and observed whether a correct choice changed.',
             '团队又给模型看同一张照片上的四个区域，让它选出病灶在哪个区域。测试时，研究人员遮住正确选项对应的区域，观察模型是否会改变原本正确的选择。') },
            { p: L('After training with ECDD, the Evidence Dependency Rate rose for both models. In locating the lesion on the original image, however, Qwen’s accuracy fell from 73.78% to 70.44%, while InternVL’s rose from 72.56% to 74.33%.',
             '用 ECDD 训练后，两款模型的证据依赖率都上升了。可在原图上定位病灶时，Qwen 的准确率从 73.78% 降到 70.44%，InternVL 则从 72.56% 升到 74.33%。') },
            { p: L('**A model that depends more on the lesion region does not necessarily find the lesion more accurately.**',
             '**模型更依赖病灶所在的区域，未必就能更准确地找到病灶。**') }
          ] }
      ] },
      { h: L('Over 85% correct without seeing a pathology image', '不看病理图，模型也能答对八成多') },
      { p: L('The researchers also applied ECDD to surgical video and pathology slides. For surgical video, the question is whether an instrument blocks the centre of the view, so the instruments are covered. Pathology questions concern the whole slide, so the original is replaced with a blank image of the same size.',
             '研究人员还把 ECDD 用在了手术视频和病理切片上。手术视频里，问题是器械有没有挡住画面中央，研究人员就遮去器械。病理问答涉及整张切片图像，团队就用同样大小的白图替换原图。') },
      { figure: [
          { src: 'assets/news/ecdd-surgery-original.webp', w: 540, h: 540, label: L('Surgical view', '手术画面'), alt: L('Surgical view with two instruments', '手术画面，可见两把器械') },
          { src: 'assets/news/ecdd-surgery-masked.webp', w: 540, h: 540, label: L('Instruments covered', '遮住手术器械'), alt: L('The same view with the instruments covered in grey', '同一画面，器械被灰色遮住') },
          { src: 'assets/news/ecdd-pathology-original.webp', w: 540, h: 540, label: L('Pathology slide', '病理切片'), alt: L('Stained pathology slide', '染色的病理切片') },
          { blank: true, label: L('Blank image', '换成白图') }
        ], caption: L('Two ways of removing evidence, in surgical views and pathology slides', '手术画面与病理切片的两种遮挡方式') },
      { p: L('Compared with standard distillation, ECDD’s Evidence Dependency Rate is 6.6 percentage points higher on surgical video and 15.5 points higher on pathology.',
             '与标准蒸馏相比，ECDD 组的证据依赖率在手术视频问答中高出 6.6 个百分点，在病理问答中高出 15.5 个百分点。') },
      { p: L('The pathology task includes one further control. The researchers trained a separate model on questions and answers only, and tested it on questions only. **It never saw a pathology image, yet reached 85.48% accuracy on 3,362 yes-or-no questions.**',
             '病理问答还有一组特别的对照。研究人员另外训练了一个模型，训练时只给它题目和答案，测试时只给它题目。**在这项任务中，它没看过一张病理图，却在 3,362 道判断题上取得了 85.48% 的准确率。**') },
      { p: L('How a question is phrased, and which answer is more common, can both give a model clues. The number of correct answers alone says little about how much the pathology image actually helped.',
             '题目怎么问、哪种答案更常见，都可能给模型提供线索。只看答对了多少题，很难判断病理图究竟帮了多大的忙。') },
      { h: L('What can a model’s predictions teach us?', '从模型的预测中，我们能学到什么？') },
      { p: L('Return to the retinal photograph. Accuracy alone hardly separates the two groups of small models. Covering the region inside the circle, and then outside it, shows that the model trained with ECDD depends more on the image information inside. Whether it recognizes the hard exudates themselves or other features of the nearby tissue, this experiment cannot yet tell.',
             '回到开头的眼底照片。只看答题准确率，我们很难区分两组小模型。遮住圈内和圈外的对照实验却表明，用 ECDD 训练后，小模型更依赖圈内的图像信息。至于它认出的是硬性渗出，还是附近组织的其他特征，这组实验还无法区分。') },
      { ask: L('Which evidence shaped the model’s judgment? And how does that evidence relate to the onset and progression of disease?',
               '⟪哪些证据影响了模型的判断？⟫\n这些证据又与疾病的发生发展⟪有什么关系？⟫') },
      { p: L('ECDD examines the first question in medical image question answering. Answering the second requires independent medical evidence. Once a specific image feature that shapes the model’s judgment is found, for example, researchers can return to a patient’s past examinations and trace when it appeared and whether it changed with the disease.',
             'ECDD 在医学影像问答中检验了第一个问题。要回答第二个问题，研究者还需要独立的医学证据。例如，一旦找到了影响模型判断的具体影像特征，就可以回到患者历次检查的记录中，追踪这一特征何时出现、是否随病情变化。') },
      { h: L('The paper', '论文原文') },
      { paper: 'When Evidence Vanishes: Distilling Visual-Evidence Dependency in Medical Vision-Language Models' },
      { p: L('This work was carried out jointly by researchers from πAI Lab at the International Academy of Phronesis Medicine (Guangdong), Yale University, ETH Zurich, the University of Texas Health Science Center at Houston, the University of Michigan, the University of Alabama at Birmingham and Northeastern University.',
             '这项研究由广东智慧医学国际研究院 πAI Lab 与耶鲁大学、苏黎世联邦理工学院、得克萨斯大学休斯敦健康科学中心、密歇根大学、阿拉巴马大学伯明翰分校、美国东北大学的研究者共同完成。') },
      { people: [
          { name: L('Qizhen Lan', '兰启臻'), role: L('First author', '第一作者'), photo: 'assets/news/ecdd-author-qizhen-lan.webp' },
          { name: L('Ronghao Chen', '陈镕浩'), role: L('Co-corresponding author', '共同通讯作者'), photo: 'assets/news/ecdd-author-ronghao-chen.webp' },
          { name: L('Zaoqu Liu', '刘灶渠'), role: L('Co-corresponding author', '共同通讯作者'), photo: 'assets/news/ecdd-author-zaoqu-liu.webp' }
        ] },
      { actions: [{ label: L('Read the paper on arXiv', '在 arXiv 阅读论文'), url: 'https://arxiv.org/abs/2610.23469v2' }] },
      { credits: L('Text and editing: Ronghao Chen · Review: Zaoqu Liu', '文案、责编：陈镕浩 · 审核：刘灶渠') }
    ]
  }, {
    id: 'ai4s-news',
    desc: L('AI4S News, the research news site of πAI Lab, reports each day in Chinese and English on new work in AI and scientific research',
            'πAI Lab 的科研新闻网站 AI4S News，每天用中文和英文报道 AI 与科学研究的新进展'),
    cover: { src: 'assets/news/ai4snews-cover.jpg', w: 1600, h: 900,
      alt: L('The blue bird of AI4S News above a dome, surrounded by objects that stand for the fields of science', 'AI4S News 的蓝色小鸟立于穹顶之上，四周是代表各科学领域的物件') },
    body: [
      { p: L('Anthropic recently released several hundred biological conjectures proposed by Claude, then screened and refined by researchers. OpenAI has described how physicists are using GPT-Ada to study the accelerating expansion of the universe.',
             '最近，Anthropic 公开了数百项由 Claude 提出、经研究人员筛选和完善的生物学猜想。OpenAI 也介绍了物理学家如何借助 GPT-Ada 研究宇宙的加速膨胀。') },
      { p: L('Following AI for Science (AI4S) takes more than reading papers. Much of the news appears first on the websites of the research teams themselves.',
             '要追踪 AI for Science（AI4S）的新进展，除了读论文，也要留意研究团队在官网上发布的消息。') },
      { p: L('Today we would like to share **AI4S News**, the research news site of πAI Lab. Every day we select noteworthy research from journals, preprint servers and laboratory websites, and report on it in Chinese and English.',
             '今天，我们想和大家分享 πAI Lab 的科研新闻网站 **AI4S News**。我们每天从期刊、预印本平台和实验室官网等渠道选取值得关注的研究，用中文和英文报道。') },
      { actions: [{ label: L('Open AI4S News', '打开 AI4S News'), url: L('https://ai4snews.piailab.cn/en', 'https://ai4snews.piailab.cn/zh') }] },
      { film: L('assets/news/ai4snews-film-en.mp4', 'assets/news/ai4snews-film-zh.mp4'), poster: L('assets/news/ai4snews-poster-en.jpg', 'assets/news/ai4snews-poster-zh.jpg'),
        label: L('AI4S News film, about one minute', 'AI4S News 演示视频，时长约一分钟') },
      { h: L('What does AI4S News follow each day?', 'AI4S News 每天追踪哪些消息？') },
      { p: L('From protein design to climate modelling, AI4S News organizes new research in seven fields of science. Two further sections, **AI News** and **AI Core**, cover newly released models, tools and methods.',
             '从蛋白质设计到气候模拟，AI4S News 按学科整理七个科学领域的研究进展。网站还设有 **AI 资讯** 和 **AI 核心** 两个栏目，介绍新发布的模型、工具和方法。') },
      { stats: [{ n: '10,901', label: L('published reports', '篇公开报道') }, { n: '500+', label: L('sources followed', '个信息来源') }, { n: '9', label: L('sections', '个主题栏目') }],
        caption: L('As of December 23, 2026', '截至 2026 年 12 月 23 日') },
      { topics: [
          { t: L('AI News', 'AI 资讯'), d: L('How efficient is Gemini Helium at inference?', 'Gemini Helium 的推理效率如何？') },
          { t: L('AI Core', 'AI 核心'), d: L('How do multiple agents divide their work?', '多个智能体怎样分工协作？') },
          { t: L('Life Sciences', '生命科学'), d: L('Finding cell boundaries in micrographs with Cellpose4', '用 Cellpose4 识别显微图像中的细胞边界') },
          { t: L('Medicine and Health', '医学与健康'), d: L('How can AI analyse diffusion MRI?', '如何用 AI 分析扩散磁共振图像？') },
          { t: L('Physical Sciences', '物质科学'), d: L('Improving the design of an axion detector with Claude', '用 Claude 改进轴子探测器的设计') },
          { t: L('Mathematics', '数学'), d: L('Verifying a proof that minimal models exist, in Lean', '用 Lean 核验极小模型存在性的证明') },
          { t: L('Earth and Environment', '地球与环境科学'), d: L('Identifying the causes of forest damage from satellite images', '用卫星图像识别森林受损的原因') },
          { t: L('Engineering', '工程科学'), d: L('Planning the placement of chip modules with generative models', '用生成模型规划芯片上各模块的位置') },
          { t: L('Humanities and Social Sciences', '人文与社会科学'), d: L('Do AI résumé screens change their standard with the name?', '换个名字，AI 筛选简历的标准会变吗？') }
        ], caption: L('One example from each section', '各栏目的报道举例') },
      { p: L('Every report carries its original source.', '每篇报道都附有原始出处。') },
      { terms: [
          { t: L('Research', '研究成果'), d: L('From the report back to the journal article or preprint, to see how the experiments were designed and what the authors concluded', '从报道回到期刊论文或预印本，查看作者怎样设计实验、得出了什么结论') },
          { t: L('Institutions', '机构动态'), d: L('Official statements from universities, institutes and laboratories on the background of a study or the availability of a new model', '从高校、科研机构和实验室的官方说明中，了解一项研究的背景或新模型的开放范围') },
          { t: L('Industry', '产业动态'), d: L('Company announcements, to check the terms of collaborations, licences, financing and acquisitions', '查阅企业公告，核实研发合作、技术授权、融资和并购的具体条款') },
          { t: L('Open source', '开源项目'), d: L('Project repositories, for the documentation and change history of models, datasets and research tools', '打开项目仓库，查看模型、数据集和研究工具的使用说明与更新记录') }
        ], cols: 4 },
      { table: [
          [L('Journals and publishers', '期刊与出版机构'), L('Nature, Cell Press', 'Nature、Cell Press')],
          [L('Preprint servers', '预印本平台'), L('arXiv, bioRxiv, medRxiv', 'arXiv、bioRxiv、medRxiv')],
          [L('Universities and institutes', '高校与科研机构'), L('Chinese Academy of Sciences, Harvard University, Stanford HAI', '中国科学院、哈佛大学、Stanford HAI')],
          [L('AI research teams', 'AI 研究团队'), L('OpenAI, Anthropic, Google DeepMind', 'OpenAI、Anthropic、Google DeepMind')],
          [L('Biopharmaceutical companies', '生物医药企业'), L('AstraZeneca, GSK, Roche', '阿斯利康、葛兰素史克、⟪罗氏⟫')],
          [L('Open-source platforms and communities', '开源平台与技术社区'), L('GitHub Trending, Hugging Face', 'GitHub Trending、Hugging Face')],
          [L('Science and technology media', '科技媒体'), L('Quanta Magazine, MIT Technology Review', 'Quanta Magazine、MIT Technology Review')]
        ], caption: L('A selection of the sources AI4S News follows', 'AI4S News 跟踪的部分信息来源') },
      { h: L('Proteomics in the π-HuB section', 'π-HuB 专题里的蛋白质组学研究') },
      { p: L('πAI Lab is academically anchored in the Proteomic Navigator of the Human Body (π-HuB), an international big science programme. AI4S News has a dedicated **π-HuB section**. Drawing on the programme’s website and on journal articles, it reports in Chinese and English on research the programme supports and on other advances in proteomics.',
             'πAI Lab 以人体蛋白质组导航国际大科学计划（π-HuB）为学术依托。我们在 AI4S News 开设了 **π-HuB 专题**，根据计划官网的消息和期刊论文，用中英文报道计划支持的研究，以及蛋白质组学领域的其他进展。') },
      { figure: [{ src: L('assets/news/ai4snews-pihub-en.webp', 'assets/news/ai4snews-pihub-zh.webp'), w: 1280, h: 660, alt: L('The π-HuB section of AI4S News', 'AI4S News 的 π-HuB 专题页') }] },
      { h: L('How is a report written?', '一篇报道是怎样写成的？') },
      { p: L('Selection, writing and review at AI4S News are fully automated.', 'AI4S News 的选稿、撰写和审核都由系统自动完成。') },
      { story: [
        { t: L('Read the original and decide whether to report it', '读原文，判断是否值得报道'), scene: { process: 0, names: [L('Read the original and decide whether to report it', '读原文，判断是否值得报道'), L('Review independently', '独立复核'), L('Extract quotations', '从原文中提取引文'), L('Write in Chinese and English', '撰写中英文报道'), L('Check both versions', '核对中英文报道'), L('Check once more before publication', '发布前再检查')] },
          body: [
            { p: L('For each study, a model first reads the original and judges what question the authors answered and what evidence they offer.', '对于一项研究，模型先读原文，判断作者回答了什么问题，提供了哪些证据。') },
            { p: L('A model weighs the importance of the question, the novelty of the method and the strength of the evidence', '模型阅读论文，评估研究问题是否重要、方法有何新意、证据是否充分') }
          ] },
        { t: L('Review independently', '独立复核'), scene: { process: 1 },
          body: [
            { p: L('A second model then reads the original independently and reaches its own judgment, without seeing the first model’s conclusion or score.', '随后，另一个模型独立阅读原文，作出判断。它看不到初审的结论和评分。') }
          ] },
        { t: L('Extract quotations', '从原文中提取引文'), scene: { process: 2 },
          body: [
            { p: L('How are quotations taken? The system divides a paper into numbered passages. The model finds those that support the report and returns only their numbers; the system then copies the passages from the paper word for word.',
             '报道中的引文是怎样摘录的？系统先把论文分成若干片段，逐一编号。模型负责找出支持报道内容的段落，只需给出编号。系统再按编号从论文中逐字摘录。') }
          ] },
        { t: L('Write in Chinese and English', '撰写中英文报道'), scene: { process: 3 },
          body: [
            { p: L('Both versions state what was found, under what conditions it holds and what remains open', '两版报道都要说明研究发现了什么，结论在什么条件下成立，还有哪些问题尚无答案') }
          ] },
        { t: L('Check both versions', '核对中英文报道'), scene: { process: 4 },
          body: [
            { p: L('Once the Chinese and English texts are written, a model compares them item by item. Do the figures, units and names agree in both languages? Does the original support every statement in the report? If any item cannot be confirmed, the report does not pass.',
             '中英文稿件写好后，系统还会调用模型逐项比对。两种语言里的数字、单位和名称是否一致？原文能否支持报道中的每一项判断？只要有一项无法确认，稿件就不能通过审核。') }
          ] },
        { t: L('Check once more before publication', '发布前再检查'), scene: { process: 5 },
          body: [
            { p: L('The record of every step is examined; if one has not passed, the report is not published', '系统检查每一步的审核记录。只要有一项没有通过，报道就不会发布') }
          ] }
      ] },
      { p: L('How much of the research covered elsewhere does AI4S News include? We collected the reports published by five Chinese AI and science media outlets from October 19 to November 19, 2026. After merging duplicates, 122 studies met the evaluation criteria, each with a link to a paper, preprint or technical report. Of these, 116 had been published on AI4S News, **a coverage of 95.1% for this sample**. The method is described in Section 6 of the technical report.',
             '其他媒体报道的研究，AI4S News 收录了多少？我们整理了五家中文 AI 与科学媒体在 2026 年 10 月 19 日至 11 月 19 日发表的报道。合并重复报道后，我们选出 122 项符合评测条件的研究，每项都附有论文、预印本或技术报告链接。其中 116 项已在 AI4S News 公开，**这组样本的覆盖率为 95.1%**。评测方法见技术报告第 6 节。') },
      { h: L('How to follow the research you care about', '怎样跟踪自己关心的研究方向？') },
      { p: L('**Today’s highlights** on the home page gathers the main recent reports. To see what is new in a field, browse by discipline, or put a question directly in **Ask**.',
             '首页的**今日看点**汇集了近期的重点报道。想了解某个领域的新进展，可以按学科浏览，也可以在**问答**里直接提问。') },
      { ask: L('What is new in AI for protein design over the past week?', '过去一周，AI 在蛋白质设计上有哪些新进展？') },
      { p: L('The system looks for answers only in reports already published on the site. Each number in an answer opens the corresponding report, and from there the original paper. If there is no relevant report, the system says so.',
             '系统只从站内已发布的报道中查找答案。点击回答中的编号，可以读到对应的报道，再从报道回到原始论文。如果没有找到相关报道，系统也会说明。') },
      { p: L('To receive reports regularly, add a keyword such as **protein design** to an email subscription and set it to weekly. Subscriptions by researcher, institution or discipline are also available.',
             '想定期收到相关报道，可以在邮件订阅中添加**蛋白质设计**这个关键词，将频率设为每周一次。也可以按研究者、机构或学科订阅。') },
      { p: L('Those who prefer a reader can subscribe by RSS. For research agents that search the literature, the **agent access** page explains the Skill, the MCP service and the read-only data interface.',
             '习惯用阅读器的同行可以订阅 RSS。如果你用科研智能体查文献，可以在 **Agent 接入**页找到 Skill、MCP 和只读数据接口的使用说明。') },
      { p: L('AI4S News is free and open. It can be browsed and searched on a computer or a phone, without registration.',
             'AI4S News 已免费开放。用电脑或手机打开网页，即可浏览和检索，无需注册。') },
      { actions: [
          { label: L('Open AI4S News', '打开 AI4S News'), url: L('https://ai4snews.piailab.cn/en', 'https://ai4snews.piailab.cn/zh') },
          { label: L('Technical report', '技术报告'), quiet: true, url: L('https://ai4snews.piailab.cn/static/technical-report/AI4S-News-Technical-Report-EN.pdf', 'https://ai4snews.piailab.cn/static/technical-report/AI4S-News-Technical-Report-ZH.pdf') }
        ] },
      { credits: L('Text: Mingyang Yan · Editing: Ronghao Chen · Review: Zaoqu Liu', '文案：闫明阳 · 责编：陈镕浩 · 审核：刘灶渠') }
    ]
  }, {
    // The WeChat announcement of 2026-12-01, brought up to date for the site (2026-12-30): product names, corpus size, the 2026-12-05 title,
    // and the benchmark figures of the paper's latest manuscript (R6), which replaced two sets of numbers in the announcement.
    id: 'omniknowledge',
    desc: L('πAI Lab introduces OmniKnowledge, which organizes papers and patents worldwide into a searchable, traceable body of knowledge, so that every conclusion can return to its original evidence',
            'πAI Lab 推出 OmniKnowledge，把全球论文与专利组织为可检索、可溯源的知识体系，让每一项结论都能回到原始证据'),
    cover: { src: 'assets/news/omniknowledge-hero.jpg', w: 1600, h: 900, plain: true,
      alt: L('OmniKnowledge: a tray of documents whose highlighted passages connect to a network of knowledge', 'OmniKnowledge：一叠文献中的高亮段落与知识网络相连') },
    body: [
      { p: L('In [πAI Lab: Scaling Discovery](/news/scaling-discovery/) we set out a scientific intelligence system of three connected layers: infrastructure, world models and research agents. Infrastructure is the root of scientific intelligence, and knowledge comes first in it: organizing the scientific understanding held in papers and patents worldwide into a searchable, traceable body of knowledge, so that every conclusion can return to its original evidence.',
             '在[《πAI Lab：Scaling Discovery》](/news/scaling-discovery/)中，我们提出基础设施、世界模型、科研智能体三层贯通的科学智能体系。基础设施是科学智能的根基，知识居其首：把全球论文与专利中的科学认识，组织为可检索、可溯源的知识体系，让每一项结论都能回到原始证据。') },
      { p: L('Today πAI Lab releases **OmniKnowledge, a unified Science-Ready knowledge foundation for scientific intelligence**, free for researchers to use.',
             '今天，πAI Lab 正式推出**为科学智能而建的 Science-Ready 统一知识底座 OmniKnowledge**，并向研究者免费开放。') },
      { ask: L('Every search into the unknown\nstands on the shoulders of all human knowledge', '让每一次对未知的求索\n都站在全人类知识的肩膀上') },
      { actions: [{ label: L('Open OmniKnowledge', '打开 OmniKnowledge'), url: 'https://omniknowledge.piailab.cn' }] },
      { film: L('assets/news/ok-film-en.mp4', 'assets/news/ok-film-zh.mp4'), poster: L('assets/news/ok-poster-en.jpg', 'assets/news/ok-poster-zh.jpg'), label: L('OmniKnowledge film, 57 seconds', 'OmniKnowledge 宣传片，时长 57 秒') },
      { h: L('Hard to find, hard to read, hard to trust', '难查全、难读透、难采信') },
      { p: L('Over the past two years the reasoning of large language models has grown steadily stronger and their context windows ever longer. Placed in a real literature investigation, however, research agents are still held back by three problems.',
             '过去两年，大语言模型的推理能力持续增强，上下文窗口也越拉越长。但把科研智能体放进真实的文献调研现场，依然常常受限于三类问题。') },
      { terms: [
          { t: L('Scattered sources', '跨源知识分散'), d: L('Biomedical work sits in specialist journal databases, new results in computing and physics appear first on preprint servers, and process know-how stays in patent databases. General web search or a single academic database rarely offers both breadth across disciplines and precision', '生物医学工作集中在专业期刊库，计算与物理前沿优先发布在预印本平台，工艺方案则留在专利库。通用网页搜索或单一学术库很难兼顾跨学科的覆盖广度与检索精度') },
          { t: L('Details out of reach', '正文细节难以利用'), d: L('The instrument settings and formulations that decide whether an experiment can be reproduced are mostly written in the Methods and Results. Parsing the original PDF directly tends to scramble columns and tables; placing whole papers in a long context raises the cost and can miss key conditions in the middle', '决定实验能否复现的仪器条件与配方参数，大多写在方法和结果章节。直接解析原始 PDF 容易在多栏和表格处乱序；把整篇塞进长上下文又会推高计算开销，也容易漏掉中段关键条件') },
          { t: L('Claims without a source', '结论缺少原文依据'), d: L('Without reliable search results, a model often writes down papers from memory that it has not checked, or mixes unreviewed preprints with retracted papers, and its conclusions cannot be verified', '当模型手头拿不到可靠检索结果时，往往会凭训练记忆写出并未查证的文献，甚至把未经同行评议的预印本与撤稿论文混作一谈，导致结论无法复核') }
        ], cols: 3 },
      { p: L('Stronger reasoning or a longer input window alone cannot take the place of an external knowledge foundation built for research.', '仅靠增强模型推理或拉长输入窗口，无法替代面向科研的外部知识底座。') },
      { h: L('A unified foundation in four layers', '统一知识底座与四层架构') },
      { p: L('OmniKnowledge follows two principles. **First, open protocols, shared by people and machines.** It connects to agents of every kind through the Model Context Protocol (MCP) and an accompanying Skill, is built into SailX, the research agent of πAI Lab, and offers a free web workspace that researchers can use directly. **Second, supplying knowledge is kept separate from reasoning on it.** The foundation concentrates on structured parsing, precise retrieval and verification down to the paragraph, and leaves research planning and scientific judgment to the agents and scholars above it.',
             'OmniKnowledge 的设计遵循两条原则。**第一，协议开放、人机共用**，既通过标准模型上下文协议（MCP）与配套工作流规范（Skill）接入各类智能体，也内置于 πAI Lab 自研科研智能体 SailX，并免费开放人类研究者可直接使用的 Web 工作台。**第二，知识供给与上层推理职责分离**，底层专注结构化解析、精准检索与段落级查证，将研究规划与科学判断交还上层智能体与学者。') },
      { p: L('The system has four layers from the bottom up. Offline construction parses many sources in their native formats and checks quality on entry; the storage layer keeps records and full text under one document model; online serving handles multi-mode retrieval and tracing to the original; and a unified interface offers the same capabilities to agents and researchers.',
             '系统自底向上分为四层：离线构建层完成多源原生解析与入库质检；存储层按统一文档模型保存题录与正文；在线服务层执行多模式检索与原文追溯；统一接口层向智能体与研究者开放一致能力。') },
      { stats: [{ n: L('476 million', '4.76 亿'), label: L('bibliographic records', '条题录') }, { n: L('28 million', '2,800 万'), label: L('structured full texts, approximately', '份结构化全文（约）') }] },
      { figure: [{ src: 'assets/blog/omniknowledge-architecture.webp', w: 1600, h: 1310, alt: L('Architecture of OmniKnowledge: offline construction, storage with an index store and a truth store, online serving, and interfaces for researchers and agents', 'OmniKnowledge 总体架构：离线构建、由索引库与原文库组成的存储层、在线服务，以及面向研究者与智能体的接口') }], caption: L('Overall architecture', '系统总体架构') },
      { h: L('Four core mechanisms', '四个核心机制') },
      { terms: [
          { t: L('Native parsing', '原生格式解析'), d: L('XML, LaTeX and PDF each follow their own path, keeping the section tree, a unique number for every paragraph, and the markers of figures, tables and equations, so that agents can read the Methods and Results directly', '依据源码形态区分 XML、LaTeX 与 PDF 流程，保留章节树、段落唯一编号以及图表公式标记，让智能体可以直接读取方法与结果章节') },
          { t: L('Two indexes, one ID', '双索引与统一标识'), d: L('Every document receives one internal identifier that links its academic and patent numbers, and a broad index of records leads into a full-text index at paragraph level', '为每篇文献分配统一内部标识，打通外部学术与专利编号，以广覆盖题录索引衔接段落级全文索引') },
          { t: L('Original text kept whole', '原文完整留存'), d: L('The index that ranks results and the store that holds the text are independent, so that indexing never damages the text and every check reads the original, unaltered paragraph', '负责排序的检索索引与保存正文的原文库相互独立，避免索引切分破坏正文，保证每次查证读到的都是未经改写的原始段落') },
          { t: L('Multi-mode retrieval', '多模式检索'), d: L('Exact matching works alongside hybrid semantic ranking. References and similar papers are offered as separate functions, and results are marked as peer-reviewed, preprint or retracted', '兼顾精确字面匹配与语义混合重排，并将参考文献获取与相似文献发现独立提供，接口在版权合规前提下同步标明同行评议、预印本与撤稿状态') }
        ], cols: 2 },
      { figure: [{ src: 'assets/news/ok-mechanisms.webp', w: 1600, h: 800, alt: L('Three panels: offline construction with format-aware parsing, the document model, and online serving with source traceability', '三个分图：按格式解析的离线构建、文档模型，以及可回到原文的在线服务') }], caption: L('How the core mechanisms work together', '核心机制的协作关系') },
      { h: L('Public benchmarks', '公开基准') },
      { p: L('With the same underlying model, neutral prompts and the same budget of calls, we compared agents connected to OmniKnowledge with agents using unified web search. Five agent frameworks took part: OpenCode, Claude Code, Codex, Pi Coding Agent and our own SailX (named OmniMind at the time of testing). The questions are a 50% sample of the official test sets of two literature tasks in AstaBench, a public benchmark for scientific agents: 134 from PaperFindingBench and 50 from ScholarQA-CS2. An independent third-party model did the scoring.',
             '我们在相同的底层推理模型、中性提示词与调用预算下，把「接入 OmniKnowledge」与「统一网页搜索」做了直接对比。参与评测的有 OpenCode、Claude Code、Codex、Pi Coding Agent 与自研的 SailX（测试时名为 OmniMind）五款框架。题目抽取自公开科学智能体基准集 AstaBench 两套文献任务官方测试集的 50%，即 PaperFindingBench 134 题、ScholarQA-CS2 50 题，由独立第三方大模型自动评分。') },
      { story: [
        { t: L('Finding papers', '文献发现'), scene: { meter: { bars: [['SailX', .3575, .2764], ['Claude Code', .3131, .2687], ['Pi Coding Agent', .3130, .2686], ['Codex', .3105, .2660], ['OpenCode', .2917, .2473]].map(function (r) {
          return { label: r[0], rows: [{ name: L('Web search', '网页搜索'), value: r[2] }, { name: 'OmniKnowledge', value: r[1], own: true }] }; }),
        max: .5, digits: 4, unit: '',
        title: L('Finding papers: overall score of five frameworks', '文献发现：五款框架的综合得分'), note: L('PaperFindingBench · 134 questions · full score 1', 'PaperFindingBench · 134 道题 · 满分 1') } },
          body: [
            { p: L('**PaperFindingBench** examines whether an agent can find the full and right set of papers on a topic. With OmniKnowledge all five frameworks score higher, and the mean rises from 0.2654 to 0.3172, **a relative gain of 19.5%**. When the title is already known, both groups are close to 0.88. The difference lies in finding papers from a question in plain language, where the mean gains 40.1%, and in filtering by conditions such as year and author, where it gains 29.3%.',
             '**PaperFindingBench** 考察智能体围绕一个课题成组找全、找准相关文献的能力。接入 OmniKnowledge 后，五款框架全部领先对照组，综合得分均值从 0.2654 升至 0.3172，**相对提升 19.5%**。已有明确线索找指定单篇时，双方均接近 0.88；真正拉开差距的是不知标题、仅用自然语言问题找文献的语义发现，均值相对提升 40.1%，按年份、作者等字段筛选的元数据条件检索相对提升 29.3%。') }
          ] },
        { t: L('Reviews with sources', '文献综述'), scene: { meter: { title: L('Reviews with sources: overall score', '文献综述：综合得分'), note: L('ScholarQA-CS2 · 50 questions · mean of five frameworks', 'ScholarQA-CS2 · 50 道题 · 五款框架的平均值'), max: 1, digits: 4, unit: '', bars: [{ label: '', rows: [{ name: L('Web search', '网页搜索'), value: .8280 }, { name: 'OmniKnowledge', value: .8352, own: true }] }] } },
          body: [
            { p: L('**ScholarQA-CS2** examines answers that draw on many papers, and the accuracy of their citations. With OmniKnowledge the mean overall score of the five frameworks rises from 0.8280 to 0.8352, and the means for key points covered, citation precision and citation recall are all higher than in the control group. SailX scores highest, at 0.8592.',
             '**ScholarQA-CS2** 检验多文献综述与精确归因的质量。接入 OmniKnowledge 后，五款框架的综合得分均值由 0.8280 升至 0.8352，要点召回、引文精确率与引文召回率的均值也都高于对照组。SailX 得分最高，达 0.8592。') }
          ] },
        { t: L('Citations that can be checked', '引用有据可查'), scene: { meter: { bars: [
          { label: 'PaperFindingBench', rows: [{ name: L('Web search', '网页搜索'), value: 19.70 }, { name: 'OmniKnowledge', value: 1.34, own: true }] },
          { label: 'ScholarQA-CS2', rows: [{ name: L('Web search', '网页搜索'), value: 14.40 }, { name: 'OmniKnowledge', value: 5.20, own: true }] }
        ], max: 25, title: L('Answers citing papers not found in the current search', '引用了本轮未检出文献的作答比例'), note: L('Mean of five frameworks · lower is better', '五款框架的平均值 · 越低越好') } },
          body: [
            { p: L('Citing from memory, without a check in the current search, is what scientific writing must avoid most. We counted the share of answers that cite papers not found in the current round of retrieval. With web search it is 19.70% and 14.40% on the two benchmarks; with OmniKnowledge it falls to **1.34%** and **5.20%**.',
             '科研写作最怕脱离当次查证凭记忆引用。我们统计了作答中混入本轮未检出文献的比例：网页搜索对照组在两套基准上分别为 19.70% 和 14.40%，接入 OmniKnowledge 后分别降至 **1.34%** 与 **5.20%**。') },
            { p: L('Higher scores did not take longer. The mean time per question falls by 5.5% on PaperFindingBench and by 11.5% on ScholarQA-CS2, which depends heavily on reading full text.',
             '更高的得分并没有以更长的时间为代价。单题平均耗时在 PaperFindingBench 上缩短 5.5%，在重度依赖长文阅读的 ScholarQA-CS2 上缩短 11.5%。') }
          ] }
      ] },
      { h: L('Research cases', '前沿科研案例') },
      { p: L('Beyond the benchmarks, agents used the live system through its standard MCP interface to complete three interdisciplinary research tasks.', '除公开基准对比外，智能体依托已上线系统，通过标准 MCP 接口完成了三类前沿跨学科科研案例。') },
      { terms: [
          { t: L('Links across fields', '跨学科脉络发现'), d: L('Searching arXiv, PubMed and PMC for work on single-cell foundation models and proteomics, the agent identified four core papers cited in common, then used similar-paper discovery to cross the barrier of terminology and found five results from neighbouring fields', '横跨 arXiv、PubMed 与 PMC 检索单细胞基础模型与蛋白质组学文献，先由参考文献交集锁定四项共引核心文献，再通过相似文献发现跨越术语壁垒，发掘五篇跨界成果') },
          { t: L('Methods compared', '跨领域方法对照'), d: L('Reading the methods sections of representative papers in crystal physics and protein docking, the agent drew out principles of geometric modelling that transfer between them, centred on the symmetries of rotation and translation in three dimensions', '直接读取材料晶体物理与蛋白质对接代表文献及领域综述的方法章节，围绕三维空间旋转、平移等刚体对称性约束，提炼可迁移的几何建模原则') },
          { t: L('A traceable review', '可溯源前沿综述'), d: L('Covering advances in single-cell and spatial proteomics from 2024 to 2026, the agent confirmed that none of the 16 papers had been retracted and marked 14 as peer-reviewed and 2 as preprints; the key quantitative conclusions trace back to the original text', '跨库梳理 2024 至 2026 年单细胞与空间蛋白质组学进展，核验 16 篇文献无撤稿记录，并明确标出 14 篇同行评议与 2 篇预印本，关键定量结论均可追溯至原文出处') }
        ], cols: 3 },
      { figure: [{ src: 'assets/news/ok-cases.webp', w: 1600, h: 1092, alt: L('Two cases: citation-network discovery between single-cell foundation models and proteomics, and method alignment between crystal physics and protein docking', '两个案例：单细胞基础模型与蛋白质组学之间的引文脉络发现，以及晶体物理与蛋白质对接的方法对照') }], caption: L('The first two cases', '前两类案例的检索与对照过程') },
      { h: L('Open access and next steps', '开放接入与演进路线') },
      { p: L('Developers can connect OmniKnowledge to their own research agents through the MCP interface and the Skill, or call all of it directly in SailX. Researchers can search and verify paragraph by paragraph in the free web workspace at any time.',
             '开发者可通过标准模型上下文协议（MCP）接口与工作流规范（Skill）将 OmniKnowledge 接入已有科研智能体，或直接在 SailX 中调用全部能力；研究者也可随时通过免费开放的 Web 工作台完成检索与逐段查证。') },
      { p: L('Next, πAI Lab will extend the evaluation to longer, real research tasks in the life sciences, materials and engineering patents, and continue to improve the parsing of complex figures and equations, the modelling of citation chains across several steps, and the tools for agents working together.',
             '后续，πAI Lab 将把评测任务延伸至生命科学、物理材料与工程专利等更多真实长程科研场景，继续推进复杂图表与数学公式的高保真解析、多跳引证脉络建模，并完善多智能体协同工具链。') },
      { actions: [{ label: L('Open OmniKnowledge', '打开 OmniKnowledge'), url: 'https://omniknowledge.piailab.cn' }] }
    ]
  }, {
    // The lab's opening article of 2026-11-28 without its section on a starting field (the founder's ruling of 2026-11-28: never mention it again).
    id: 'scaling-discovery',
    desc: L('The opening article of πAI Lab: its mission of Scaling Discovery, and a research system of infrastructure, models and agents that keeps accumulating',
            'πAI Lab 的开篇文章：以 Scaling Discovery 为使命，构建基础设施、模型、智能体三层贯通、持续积累的研究体系'),
    cover: { src: 'assets/news/scaling-discovery-figure.jpg', w: 1600, h: 805, plain: true,
      alt: L('Scaling Discovery: research agents, a biomedical world model and infrastructure as three layers, with results flowing back', 'Scaling Discovery：科研智能体、生物医学世界模型与基础设施三层贯通，成果回流体系') },
    body: [
      { p: L('AI for Science has become a direction in which the world’s scientific frontiers and national strategies compete to invest. In 2024 the Nobel Prize in Chemistry was awarded for computational protein design and protein structure prediction; in 2023 China launched a dedicated programme for research driven by artificial intelligence. Research agents have followed, and AI has begun to plan studies, call tools and decide the next step from the results.',
             '人工智能驱动的科学研究（AI for Science），已成为世界科技前沿与各国科技战略竞相布局的方向。2024 年，诺贝尔化学奖授予计算蛋白质设计与蛋白质结构预测；2023 年，我国启动「人工智能驱动的科学研究」专项部署。科研智能体随之兴起，人工智能开始规划研究、调用工具，并依据结果决定下一步。') },
      { p: L('Artificial intelligence has found its own law of growth: as data, computing power and models are invested, capability keeps rising. Scientific discovery has not yet found such a law. Data are scattered across many databases, tools and methods are buried in papers and experience, and knowledge is hard to trace back to its original evidence. An agent entering a study has to understand all of these resources from the beginning. Agents come and go, while the foundation on which research unfolds has never accumulated.',
             '人工智能已经找到自己的增长规律：数据、算力与模型持续投入，能力随之持续跃升。科学发现尚未找到这样的规律。数据散落于众多数据库，工具与方法沉淀在论文和经验之中，知识难以回溯到原始证据；智能体每进入一项研究，都要从头理解这些资源。智能体不断更替，科学研究赖以展开的基础却始终未能积累。') },
      { ask: L('The mission of πAI Lab is Scaling Discovery:\nto build a system in which scientific discovery advances by its own iteration,\nand to make major original discoveries at the frontiers of science,\nabove all in biomedicine',
               'πAI Lab 以 Scaling Discovery 为使命\n致力构筑科学发现自主迭代的跃迁体系\n在科学前沿，尤其是生物医学领域，\n做出重大原创发现') },
      { p: L('This mission shares its origin with the Proteomic Navigator of the Human Body (π-HuB), an international big science programme. Initiated by Fuchu He, Academician of the Chinese Academy of Sciences, who serves as its chief scientist, π-HuB published a white paper signed by scientists from 18 countries in Nature in 2024 and received national approval in 2026. It is the first international big science programme approved in China’s biomedical field, and the International Academy of Phronesis Medicine (Guangdong) is its implementing institution.',
             'πAI Lab 的这一使命，与人体蛋白质组导航国际大科学计划（π-HuB）一脉相承。π-HuB 由中国科学院院士贺福初倡议发起并担任首席科学家，18 国科学家联署的白皮书于 2024 年发表于《Nature》，2026 年经国家批准立项，是我国生物医药领域首个获批立项的国际大科学计划；广东智慧医学国际研究院是其实施主体。') },
      { p: L('π-HuB describes the states of human health and disease through the proteome, uses artificial intelligence to project how those states change, and plans the path from disease back to health. Its aim meets that of πAI Lab’s research system. The standardized, large-scale human proteome data that π-HuB produces lay the ground for biomedical world models and research agents; the infrastructure, models and agents that πAI Lab builds provide scientific intelligence for the navigation of π-HuB.',
             'π-HuB 以蛋白质组刻画人体的健康与疾病状态，借助人工智能推演状态演变，规划由疾病回归健康的路径。这与 πAI Lab 的研究体系目标相通：π-HuB 产出的标准化、大规模人体蛋白质组数据，为生物医学世界模型与科研智能体奠定根基；πAI Lab 构建的基础设施、模型与智能体，为 π-HuB 的导航提供科学智能。') },
      { story: [
        { h: L('Three layers', '三层布局'), scene: { img: { src: 'assets/news/sd-layers.webp', w: 1600, h: 1213, alt: L('Three layers: infrastructure at the base, the biomedical world model above it, research agents at the top', '三层布局：底层为基础设施，其上为生物医学世界模型，顶层为科研智能体') } },
          body: [
            { p: L('πAI Lab is building a research system of three connected layers: infrastructure, models and agents. Infrastructure makes scientific resources usable, trustworthy and cumulative for agents; models learn on it how natural and living systems work; research agents rely on both to carry out research independently.',
             'πAI Lab 构建基础设施、模型、智能体三层贯通的研究体系：基础设施使科学资源对智能体可用、可信、可积累；模型在其上学习自然与生命系统的运行规律；科研智能体依托二者独立开展研究。') }
          ] },
        { h: L('Infrastructure: knowledge, data, tools and environments', '基础设施：知识、数据、工具、环境'), scene: { img: { src: 'assets/news/sd-infrastructure.webp', w: 1600, h: 1570, alt: L('Four parts of the infrastructure: knowledge, data, tools and environments, open to any agent', '基础设施的四个部分：知识、数据、工具、环境，面向各类智能体开放') } },
          body: [
            { p: L('Infrastructure is the root of scientific intelligence. It is open to agents of every kind and attached to none of them.', '基础设施是科学智能的根基，面向各类智能体开放，不依附于任何一个智能体。') },
            { terms: [
          { t: L('Knowledge', '知识'), d: L('Organizes the scientific understanding in papers and patents worldwide into a body of knowledge that can be searched, traced and reasoned over, so that every conclusion can return to its original evidence', '将全球论文与专利中的科学认识，组织为可检索、可溯源、可推理的知识体系，使每一项结论都能回到原始证据') },
          { t: L('Data', '数据'), d: L('Organizes scattered omics, drug and clinical data into scientific objects that agents can discover and call, keeping their source, version and meaning', '将分散的组学、药物、临床等科学数据，组织为智能体可发现、可调用的科学对象，并保留来源、版本与语义') },
          { t: L('Tools', '工具'), d: L('Organizes analytical methods and software, together with the conditions under which they apply, into tools that agents can call directly, knowing how to run them, when they apply and how to read the results', '将科学分析方法与软件连同其适用条件，组织为智能体可直接调用的科学工具，使智能体既能运行工具，也懂得何时适用、结果如何判读') },
          { t: L('Environments', '环境'), d: L('Turns frontier studies into reproducible, scorable research tasks for evaluating and training agents, so that every gain in capability has evidence behind it', '将前沿研究改编为可复现、可评分的科研任务，用于评测和训练智能体，使智能体能力的每一次提升都有据可循') }
        ] }
          ] },
        { h: L('Models: a biomedical world model', '模型：生物医学世界模型'), scene: { img: { src: 'assets/news/sd-world-model.webp', w: 1600, h: 1184, alt: L('The world model learns state changes from molecule to individual, and screens hypotheses before experiment', '世界模型学习从分子到个体的状态变化，并在实验前筛选假说') } },
          body: [
            { p: L('On this infrastructure πAI Lab first develops a biomedical world model. Across the scales of molecule, cell, tissue and individual, it learns how the state of living systems changes under interventions such as genes and drugs; the virtual cell is a typical example. A world model gives agents the ability to simulate: large numbers of hypotheses are first simulated and screened in the model, and only the few most promising go on to experiment.',
             '在基础设施之上，πAI Lab 首先发展生物医学世界模型。它面向分子、细胞、组织与个体等尺度，学习生命系统在基因、药物等干预下的状态变化，虚拟细胞是其中的典型代表。世界模型赋予智能体推演的能力：大量假说先在模型中推演、筛选，最有希望的少数再交付实验。') }
          ] },
        { h: L('Research agents: independent research and analogical reasoning', '科研智能体：独立研究与类比推理'), scene: { img: { src: 'assets/news/sd-agents.webp', w: 1600, h: 1027, alt: L('A research agent calls on knowledge, data, tools and models; analogical reasoning maps the structure of another field onto the current problem', '科研智能体调用知识、数据、工具与模型；类比推理将其他领域的结构映射到当前问题') } },
          body: [
            { p: L('With infrastructure and models in place, research agents can truly carry out research. The agents that πAI Lab develops plan studies independently, call on knowledge, data, tools and models, conduct long-horizon analysis, and evolve with every study.',
             '有了基础设施与模型，科研智能体方能真正开展研究。πAI Lab 发展的科研智能体，能够独立规划研究，调用知识、数据、工具与模型，开展长程分析，并在一次次研究中持续进化。') },
            { p: L('Proposing an original hypothesis is often the most decisive step in scientific discovery. πAI Lab studies analogical reasoning, so that an agent whose research has stalled can draw on an idea of the same structure from another field, restate the scientific question and propose an original hypothesis.',
             '原创假说的提出，往往是科学发现中最关键的一步。πAI Lab 研究类比推理，使智能体在研究受阻时，能够借鉴其他领域结构相同的思路，重新表述科学问题，提出原创假说。') }
          ] }
      ] },
      { story: [
        { h: 'Scaling Discovery', scene: { img: { src: 'assets/news/sd-loop.webp', w: 1536, h: 1050, alt: L('The loop: prediction, registration before the experiment, laboratories, and results flowing back into the three layers', '研究闭环：提出预测、实验前登记、实验室验证，结果回流三层体系') } },
          body: [
            { p: L('The three layers together form a loop that keeps evolving. Predictions made by research agents are registered before the experiment begins and handed to partner laboratories, with the experimental result as the final judge. Results flow back into the system, enriching knowledge and data, calibrating the models and training the agents.',
             '三层贯通，构成持续进化的闭环。科研智能体提出的预测在实验开始前登记，交由合作实验室开展实验，以实验结果为最终判据；实验结果回流体系，充实知识与数据，校准模型，训练智能体。') }
          ] },
        { t: L('Every study raises the next', '每一项研究都在抬高起点'), scene: { img: { src: 'assets/news/sd-cumulative.webp', w: 1536, h: 560, alt: L('With every study the foundation grows by a layer', '每完成一项研究，体系的积累便增加一层') } },
          body: [
            { p: L('Every study raises the starting point of the next. The more is invested, the deeper the infrastructure, the more accurate the models and the more capable the agents, and the breadth and depth of discovery grow with them. Models and agents will continue to be replaced; what the system has accumulated remains.',
             '每一项研究，都在抬高下一项研究的起点。投入越多，基础设施越深厚，模型越精准，智能体越强大，发现的广度与深度随之拓展。模型与智能体会不断更替，体系中的积累长久留存。') }
          ] }
      ] },
      { ask: L('When scientific discovery has its own law of growth,\nmajor original discoveries can be expected to keep emerging', '当科学发现也拥有自己的增长规律，\n重大原创发现便有望源源不断地涌现') }
    ]
  }];
})();
