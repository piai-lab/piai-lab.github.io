/* πAI Lab website: the news articles that live on the site itself (/news/<id>/). Classic script, loaded after content.js by article.html only.
   One record per article; its card on the News page is the entry of the same id in content.js (date, kind, title, cover).
   To add an article: a record here, an entry with `page: '/news/<id>/'` in content.js, then tools/make-cjk-subset.mjs and the build.
   Text is an {en, zh} pair. In running text **x** is emphasis and [x](url) a link. Block types (rendered by article.js):
     p text · h heading · ask a question set on its own line · figure images with labels · bars a bar chart · terms name and description
     stats large numbers · topics small cards · table two columns · steps numbered process · film · people · actions buttons · credits */
(function () {
  function L(en, zh) { return { en: en, zh: zh }; }
  var P = window.PIAI;

  P.articles = [{
    id: 'ecdd',
    desc: L('ECDD, a training method for medical AI from πAI Lab and six universities, brings the effect of image evidence on a model’s judgment into training',
            'πAI Lab 与六所高校的研究者提出 ECDD，把影像证据对判断的影响纳入医学 AI 的模型训练'),
    cover: { src: 'assets/news/ecdd-cover.jpg', w: 1600, h: 900, plain: true,
      alt: L('The same retinal photograph before and after the circled region is covered', '同一张眼底照片，圈内区域遮挡前后的对照') },
    body: [
      { p: L('Researchers from **πAI Lab at the International Academy of Phronesis Medicine (Guangdong)**, Yale University, ETH Zurich and four other universities have introduced **ECDD**, a new method for training medical AI. It trains a small model on how a large model’s scores change once a lesion is covered. In question answering on retinal photographs, compared with conventional training, **the small model’s accuracy is almost unchanged, while its answers depend far more on the image region that contains the lesion.**',
             '**广东智慧医学国际研究院 πAI Lab** 与耶鲁大学、苏黎世联邦理工学院等六所高校的研究者共同提出了医学 AI 训练新方法 **ECDD**。团队用大模型在病灶遮挡前后的打分变化来训练小模型。在眼底照片问答中，与常规训练相比，**小模型的答题准确率几乎不变，作答时却更依赖病灶所在区域的图像信息。**') },
      { p: L('The π-HuB international big science programme (the Proteomic Navigator of the Human Body) studies changes in the proteome to understand how the human body moves from health to disease, and where intervention is possible. AI can help researchers find patterns in vast medical data. To gain new medical understanding from a model’s predictions, however, one question has to be settled first: **what evidence did the model rely on when it reached its judgment?**',
             '人体蛋白质组导航国际大科学计划（π-HuB）希望通过研究蛋白质组的变化，理解人体如何从健康走向疾病，进而寻找干预的机会。AI 可以帮助研究者从海量医学数据中发现规律。但如果我们希望从模型的预测中获得新的医学认识，就需要进一步弄清楚，**模型作出判断时，究竟依赖了哪些证据？**') },

      { h: L('Which part of the image does a correct answer need?', '答对一道题，⟪需要看图中的⟫⟪哪一部分？⟫') },
      { p: L('Take this retinal photograph. The yellowish-white spots inside the orange circle on the left are known in medicine as hard exudates. Asked whether there are hard exudates inside the circle, the correct answer is “yes”.',
             '以这张眼底照片为例。左图橙色圈里的黄白色斑点，医学上称为硬性渗出。问 AI 圈里有没有硬性渗出，正确答案是「有」。') },
      { figure: [
          { src: 'assets/news/ecdd-fundus-original.webp', w: 540, h: 540, label: L('Original', '原图'), alt: L('Retinal photograph with a lesion inside an orange circle', '眼底照片，橙色圈内有病灶') },
          { src: 'assets/news/ecdd-fundus-masked.webp', w: 540, h: 540, label: L('Lesion covered', '遮住病灶'), alt: L('The same photograph with the circled region covered by a solid patch', '同一张照片，圈内区域被纯色色块盖住') },
          { src: 'assets/news/ecdd-fundus-shifted.webp', w: 540, h: 540, label: L('Patch moved at random', '随机移位'), alt: L('The same photograph with the patch moved outside the circle', '同一张照片，色块移到了圈外') }
        ], caption: L('The orange circle is in the same position in all three images', '三张图中，橙色圈的位置相同') },
      { p: L('There are similar spots outside the circle. A model that answers “yes” whenever it sees such spots would also get this question right. The researchers wanted to know: **with the region inside the circle covered, would the model still answer “yes”?**',
             '圈外也有同样的斑点。假如模型一看到斑点就答「有」，它也能拿到这一分。研究人员想知道，**遮住圈内区域，模型还会答「有」吗？**') },
      { p: L('The team marked different regions on 34 retinal photographs, giving 918 yes-or-no questions. They trained the same small model, Qwen-3B, with a conventional method (standard distillation) and with ECDD, three independent runs each. On the original images the mean accuracies were **81.55%** and **81.30%**.',
             '团队在 34 张眼底照片上圈出不同区域，得到 918 道判断题。他们用常规训练方法（标准蒸馏）和 ECDD 分别训练同一款小模型 Qwen-3B，每组独立训练三次。看原图时，两组的平均准确率分别为 **81.55%** 和 **81.30%**。') },
      { p: L('In **381** of these questions there is indeed a lesion inside the circle. The researchers covered that region with a solid patch and asked the same question again.',
             '其中有 **381 道题**，圈内确实有病灶。研究人员用纯色色块盖住圈内区域，再问同样的问题。') },
      { p: L('In how many of the 381 did the model answer “yes” on the original image and “no” once the region was covered? The mean was **31.76%** with standard distillation and **62.38%** with ECDD, nearly twice as high.',
             '在这 381 道题中，有多少题模型看原图时答「有」，遮挡后改答「没有」？标准蒸馏组平均为 **31.76%**，ECDD 组为 **62.38%**，接近前者的两倍。') },
      { bars: [
          { label: L('Lesion covered', '遮住病灶'), rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 31.76 }, { name: 'ECDD', value: 62.38, own: true }] },
          { label: L('Patch moved at random', '随机移位'), rows: [{ name: L('Standard distillation', '标准蒸馏'), value: 4.72 }, { name: 'ECDD', value: 4.02, own: true }] }
        ], title: L('Share of answers that turn from right to wrong once the image is covered', '遮挡后，多少道题从答对变成答错？'),
        note: L('381 questions with a lesion · Qwen-3B · mean of three training runs', '381 道有病灶的题 · Qwen-3B · 三次训练的平均值'),
        caption: L('Both groups are scored against the labels of the original images', '两组均按原图标注判定对错') },
      { p: L('The paper calls this share the **Evidence Dependency Rate (EDR)**. Answers are scored against the labels of the original image both before and after covering, so a change from “yes” to “no” counts as a change from right to wrong.',
             '论文把这一比例称为**证据依赖率（EDR）**。遮挡前后都按原图的标注判分，因此从「有」改答「没有」，就记为从答对变成答错。') },
      { p: L('If the ECDD model were simply more easily disturbed by a patch, a patch placed elsewhere should have a similar effect.',
             '如果只是 ECDD 组更容易受色块干扰，那么色块换个位置，应该也会有类似的效果。') },
      { p: L('The researchers moved a patch of the same size and shape to a random position and left the orange circle where it was. This time fewer than **5%** of answers changed from “yes” to “no” in either group. **Once the patch was moved, the gap between the two groups almost disappeared.**',
             '研究人员把大小、形状相同的色块移到随机位置，橙色圈留在原处。这一次，两组从「有」改答「没有」的比例都不到 **5%**。**遮挡的位置变了，两组之间的差距就几乎消失了。**') },

      { h: L('“Yes” both times, with different confidence', '两次都答「有」，把握却不一样') },
      { p: L('The experiment above counts whether the model changes its answer. In training, the researchers were also interested in a finer change.',
             '上面的实验统计模型有没有改答案。训练时，研究人员还关心一种更细微的变化。') },
      { p: L('In the retinal experiment, the 32B model of the Qwen2.5-VL family guides the 3B model of the same family. For each question the large model gives a score to “yes” and a score to “no”. Standard distillation has the small model imitate the scores the large model gives on the original image.',
             '在眼底实验中，团队用 Qwen2.5-VL 系列的 32B 模型指导同系列的 3B 模型。大模型每次回答，都会分别给「有」和「没有」打分。标准蒸馏让小模型模仿大模型看原图时给出的分数。') },
      { p: L('Suppose “yes” scores far above “no” on the original image, and only slightly above it once the lesion is covered. The large model answers “yes” both times, but the margin has narrowed: the second time, it is much less certain.',
             '假设看原图时，「有」的分数远高于「没有」。遮住病灶后，「有」只领先一点点。大模型两次都答「有」，但分差缩小了，说明它第二次已经没那么有把握了。') },
      { figure: [{ src: 'assets/news/ecdd-distillation.webp', w: 1600, h: 676,
          alt: L('Left, standard distillation: the student imitates the teacher’s scores on the original image. Right, ECDD: the student also learns how the teacher’s score margin drops when visual evidence is absent',
                 '左为标准蒸馏：学生模型模仿教师模型看原图时的打分。右为 ECDD：学生模型还学习视觉证据缺失时教师模型分差的下降') }],
        caption: L('Standard distillation (left) and ECDD (right). Figure from the paper', '左为标准蒸馏，右为 ECDD') },
      { p: L('Evidence-Conditioned Dependency Distillation (ECDD) uses the difference between these two sets of scores. From the questions with a lesion inside the circle, the researchers first select those the large model answers correctly on the original image and whose lead for “yes” narrows markedly once the region is covered.',
             '证据条件依赖蒸馏（ECDD）就利用了这两次打分的差别。研究人员先从圈内确有病灶的题里，挑出大模型看原图时答对、遮挡后「有」的领先幅度明显缩小的题。') },
      { p: L('For each selected question, the change in the large model’s margin determines how much the small model’s margin should narrow at the least. Training adds a penalty only when it narrows by less than that. **As long as the margin narrows enough, a small model that answers “yes” both times still meets the training target.**',
             '对每一道入选的题，团队根据大模型的分差变化，算出小模型的分差至少应该缩小多少。只有缩小的幅度不够，训练时才会额外扣分。**只要分差缩小得足够多，小模型两次都答「有」也能达到训练要求。**') },
      { p: L('Once trained, the small model works from the original image alone. For hospitals that wish to process images on site, this means there is no need to deploy the large model as well, or to prepare a covered copy of every photograph.',
             '训练完成后，小模型只需看原图就能独立作答。对希望在院内处理影像的医院来说，这意味着无需同时部署大模型，也不用给每张照片另做一张遮挡图。') },

      { h: L('How much does one more covered image teach?', '多看一张遮挡图，能学到多少？') },
      { p: L('ECDD uses one covered image more than standard distillation. What if the small model also sees both images and imitates the large model’s scores on each, without being required to narrow its margin by a given amount?',
             '和标准蒸馏相比，ECDD 训练时多用了一张遮挡图。如果让小模型也看这两张图，分别模仿大模型的两次打分，却不要求分差缩小到一定程度，结果会怎样？') },
      { p: L('The team calls this paired distillation (Paired-KD). With the lesion covered by a solid patch, its Evidence Dependency Rate reaches **49.96%**. Simply seeing one covered image more, and imitating the large model’s scores on it, closes over half of the gap between standard distillation and ECDD.',
             '团队把这种方法称为成对蒸馏（Paired-KD）。用纯色色块遮住病灶时，成对蒸馏组的证据依赖率达到 **49.96%**。也就是说，让小模型多看一张遮挡图、模仿大模型在这张图上的打分，就已经缩小了标准蒸馏和 ECDD 之间一半以上的差距。') },
      { p: L('The researchers then replaced the solid patch with image inpainting, which fills the lesion region with surrounding pixels.',
             '接着，研究人员把纯色色块换成了图像修补，用周围的像素填补病灶所在的区域。') },
      { p: L('In **16 questions** from 10 retinal photographs, the ECDD model answered “yes” on every original image, “no” whenever the solid patch was applied, and “yes” again when inpainting was used instead. The same pattern appeared in all three independent training runs.',
             '其中有 **16 道题**，来自 10 张眼底照片。看原图时，ECDD 模型在这 16 道题上都答「有」。盖上纯色色块，它一律改答「没有」。换用图像修补，它又全都答「有」。三次独立训练都出现了这个现象。') },
      { p: L('Across all 381 questions, ECDD’s rate is about 12 percentage points above that of paired distillation with the solid patch. With inpainting, ECDD stands at **51.27%** and paired distillation at **52.84%**: less than 2 points apart, and in the opposite order.',
             '再看全部 381 道题。用纯色色块时，ECDD 组的证据依赖率比成对蒸馏组高约 12 个百分点。换成图像修补，ECDD 组为 **51.27%**，成对蒸馏组为 **52.84%**，两组相差不到 2 个百分点，顺序也变了。') },
      { p: L('Covering a lesion sometimes covers nearby tissue as well, and may leave a visible edge on the photograph. A changed answer alone does not show which detail caused it.',
             '遮挡一处病灶，有时会连同附近的组织一起遮住，还可能在照片上留下一圈明显的边缘。仅凭模型改了答案，还分不清究竟是哪处细节影响了它。') },

      { h: L('Does more dependence on the lesion mean finding it more accurately?', '更依赖⟪病灶所在的区域⟫，⟪就能找得更准吗？⟫') },
      { p: L('With another small model, InternVL-2B, deciding whether there is a lesion inside the circle, standard distillation already gives an Evidence Dependency Rate of **70.43%**. ECDD raises it to **76.20%**. The direction is the same as with Qwen; the size of the change is much smaller.',
             '换用另一款小模型 InternVL-2B 判断圈里有没有病灶，标准蒸馏组的证据依赖率已经有 **70.43%**。用 ECDD 训练后，这一比例升到 **76.20%**。变化方向和 Qwen 一致，幅度却小得多。') },
      { p: L('The team also showed the models four regions of the same photograph and asked which one contains the lesion. In testing, they covered the region of the correct option and observed whether a correct choice changed.',
             '团队又给模型看同一张照片上的四个区域，让它选出病灶在哪个区域。测试时，研究人员遮住正确选项对应的区域，观察模型是否会改变原本正确的选择。') },
      { p: L('After training with ECDD, the Evidence Dependency Rate rose for both models. In locating the lesion on the original image, however, Qwen’s accuracy fell from 73.78% to 70.44%, while InternVL’s rose from 72.56% to 74.33%.',
             '用 ECDD 训练后，两款模型的证据依赖率都上升了。可在原图上定位病灶时，Qwen 的准确率从 73.78% 降到 70.44%，InternVL 则从 72.56% 升到 74.33%。') },
      { p: L('**A model that depends more on the lesion region does not necessarily find the lesion more accurately.**',
             '**模型更依赖病灶所在的区域，未必就能更准确地找到病灶。**') },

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
        ] },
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
      { p: L('Selection, writing and review at AI4S News are fully automated. For each study, a model first reads the original and judges what question the authors answered and what evidence they offer. A second model then reads the original independently and reaches its own judgment, without seeing the first model’s conclusion or score.',
             'AI4S News 的选稿、撰写和审核都由系统自动完成。对于一项研究，模型先读原文，判断作者回答了什么问题，提供了哪些证据。随后，另一个模型独立阅读原文，作出判断。它看不到初审的结论和评分。') },
      { p: L('How are quotations taken? The system divides a paper into numbered passages. The model finds those that support the report and returns only their numbers; the system then copies the passages from the paper word for word.',
             '报道中的引文是怎样摘录的？系统先把论文分成若干片段，逐一编号。模型负责找出支持报道内容的段落，只需给出编号。系统再按编号从论文中逐字摘录。') },
      { p: L('Once the Chinese and English texts are written, a model compares them item by item. Do the figures, units and names agree in both languages? Does the original support every statement in the report? If any item cannot be confirmed, the report does not pass.',
             '中英文稿件写好后，系统还会调用模型逐项比对。两种语言里的数字、单位和名称是否一致？原文能否支持报道中的每一项判断？只要有一项无法确认，稿件就不能通过审核。') },
      { steps: [
          { t: L('Read the original and decide whether to report it', '读原文，判断是否值得报道'), d: L('A model weighs the importance of the question, the novelty of the method and the strength of the evidence', '模型阅读论文，评估研究问题是否重要、方法有何新意、证据是否充分') },
          { t: L('Review independently', '独立复核'), d: L('Another model reads the original afresh, without seeing the first opinion or score', '另一个模型重新阅读原文，独立作出判断。它看不到初审的意见和评分') },
          { t: L('Extract quotations', '从原文中提取引文'), d: L('The model selects numbered passages; the system copies them word for word', '系统给原文片段编号。模型选出支持报道内容的片段，系统按编号逐字提取原文') },
          { t: L('Write in Chinese and English', '撰写中英文报道'), d: L('Both versions state what was found, under what conditions it holds and what remains open', '两版报道都要说明研究发现了什么，结论在什么条件下成立，还有哪些问题尚无答案') },
          { t: L('Check both versions', '核对中英文报道'), d: L('Statements are checked against the original, then the two languages against each other, above all figures, units and names', '审核模型对照原文检查报道中的说法，再核对中英文表述是否一致，尤其是数字、单位和名称') },
          { t: L('Check once more before publication', '发布前再检查'), d: L('The record of every step is examined; if one has not passed, the report is not published', '系统检查每一步的审核记录。只要有一项没有通过，报道就不会发布') }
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
  }];
})();
