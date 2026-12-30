/* 文字全部取自已发文章；数字为 381 道有病灶的题、Qwen-3B、三次训练平均 */
var T={
 title:'<span class="nb">πAI Lab 与耶鲁、</span><span class="nb">苏黎世联邦理工等提出 ECDD</span><br><span class="nb">让医学 AI 根据影像证据调整判断</span>',
 lead:'小模型的答题准确率几乎不变，作答时却<b>更依赖病灶所在区域的图像信息</b>',
 open:['<b>广东智慧医学国际研究院 πAI Lab</b> 与耶鲁大学、苏黎世联邦理工学院等六所高校的研究者共同提出了医学 AI 训练新方法 <b>ECDD</b>。团队用大模型在病灶遮挡前后的打分变化来训练小模型。','人体蛋白质组导航国际大科学计划（π-HuB）希望通过研究蛋白质组的变化，理解人体如何从健康走向疾病，进而寻找干预的机会。AI 可以帮助研究者从海量医学数据中发现规律。但如果我们希望从模型的预测中获得新的医学认识，就需要进一步弄清楚，<b>模型作出判断时，究竟依赖了哪些证据？</b>'],
 h1:'答对一道题，<span class="nb">需要看图中的哪一部分？</span>',
 s:['以这张眼底照片为例。橙色圈里的黄白色斑点，医学上称为硬性渗出。问 AI 圈里有没有硬性渗出，正确答案是「有」。圈外也有同样的斑点，假如模型一看到斑点就答「有」，它也能拿到这一分。',
    '圈内确实有病灶的题共 <b>381 道</b>。研究人员用纯色色块盖住圈内区域，再问同样的问题。看原图时答「有」、遮挡后改答「没有」的题，ECDD 组接近标准蒸馏组的<b>两倍</b>。',
    '把大小、形状相同的色块移到随机位置，橙色圈留在原处。这一次，两组改答的比例都不到 5%。<b>遮挡的位置变了，两组之间的差距就几乎消失了。</b>'],
 st:['原图','遮住病灶','随机移位'],
 h2:'两次都答「有」，<span class="nb">把握却不一样</span>',
 g:['大模型每次回答，都会分别给「有」和「没有」打分。假设看原图时，「有」的分数远高于「没有」；遮住病灶后，「有」只领先一点点。大模型两次都答「有」，但分差缩小了，说明它第二次已经没那么有把握了。','证据条件依赖蒸馏（ECDD）就利用了这两次打分的差别：根据大模型的分差变化，算出小模型的分差至少应该缩小多少。<b>只要分差缩小得足够多，小模型两次都答「有」也能达到训练要求。</b>'],
 h3:'不看病理图，<span class="nb">模型也能答对八成多</span>',
 q:['研究人员还把 ECDD 用在了手术视频和病理切片上。手术视频里，研究人员遮去器械；病理问答涉及整张切片图像，团队就用同样大小的白图替换原图。','研究人员另外训练了一个模型，训练时只给它题目和答案，测试时只给它题目。它没看过一张病理图，却在 3,362 道判断题上取得了 <b>85.48%</b> 的准确率。']
};

var ZH=/[?&]lang=zh/.test(location.search);
T.hs=['','遮住圈内区域，模型还会答「有」吗？','色块换个位置，结果会一样吗？'];T.hsurg='手术画面里，遮去的是器械';T.when='论文 · 2026 年 12 月 30 日';
T.g1=['看原图','有','没有','大幅领先，把握很大'];T.g2=['遮住病灶','有','没有','只领先一点点，把握变小'];T.std='标准蒸馏';
T.m=['看原图，答对的题','遮挡后，从答对变成答错的题','移位后，从答对变成答错的题'];
if(!ZH)T={
 title:'πAI Lab and six universities introduce ECDD<br><span class="nb">bringing image evidence into how medical AI is trained</span>',
 lead:'Accuracy is almost unchanged, while answers <b>depend far more on the image region that contains the lesion</b>',
 when:'Paper · 30 December 2026',
 open:['Researchers from <b>πAI Lab at the International Academy of Phronesis Medicine (Guangdong)</b>, Yale University, ETH Zurich and four other universities have introduced <b>ECDD</b>, a new method for training medical AI. It trains a small model on how a large model’s scores change once a lesion is covered.','The π-HuB international big science programme studies changes in the proteome to understand how the human body moves from health to disease, and where intervention is possible. To gain new medical understanding from a model’s predictions, one question has to be settled first: <b>what evidence did the model rely on when it reached its judgment?</b>'],
 h1:'Which part of the image does a correct answer need?',
 hs:['','With the circle covered, would the model still answer “yes”?','Does the position of the patch matter?'],
 s:['Take this retinal photograph. The yellowish-white spots inside the orange circle are known in medicine as hard exudates. Asked whether there are any inside the circle, the correct answer is “yes”. There are similar spots outside the circle, so a model that answers “yes” whenever it sees such spots would also get this question right.',
    'In <b>381</b> questions there is indeed a lesion inside the circle. The researchers covered that region with a solid patch and asked again. The share of answers that changed from “yes” to “no” was nearly <b>twice</b> as high with ECDD as with standard distillation.',
    'The researchers moved a patch of the same size and shape to a random position and left the orange circle where it was. This time fewer than 5% of answers changed in either group. <b>Once the patch was moved, the gap between the two groups almost disappeared.</b>'],
 st:['Original','Lesion covered','Patch moved'],
 h2:'“Yes” both times, with different confidence',
 g:['For each question the large model gives a score to “yes” and a score to “no”. Suppose “yes” scores far above “no” on the original image, and only slightly above it once the lesion is covered. The large model answers “yes” both times, but the margin has narrowed: the second time, it is much less certain.','Evidence-Conditioned Dependency Distillation (ECDD) uses this difference. The change in the large model’s margin determines how much the small model’s margin should narrow at the least. <b>As long as it narrows enough, a small model that answers “yes” both times still meets the training target.</b>'],
 g1:['Original image','Yes','No','Far ahead, highly certain'],g2:['Lesion covered','Yes','No','Slightly ahead, less certain'],
 h3:'Over 85% correct without seeing a pathology image',hsurg:'In surgical views, the instruments are covered',
 q:['The researchers also applied ECDD to surgical video and pathology slides. For surgical video the instruments are covered. Pathology questions concern the whole slide, so the original is replaced with a blank image of the same size.','The researchers trained a separate model on questions and answers only, and tested it on questions only. It never saw a pathology image, yet reached <b>85.48%</b> accuracy on 3,362 yes-or-no questions.'],
 std:'Standard distillation',m:['Correct on the original image','Right to wrong once the lesion is covered','Right to wrong once the patch is moved']};
var N='assets/news/',M=[[T.m[0],81.55,81.30],[T.m[1],31.76,62.38],[T.m[2],4.72,4.02]];
var ps=function(a){return a.map(function(x){return '<p class="p">'+x+'</p>'}).join('')};
var eye=function(){return '<div class="eye" data-s="0"><img src="'+N+'ecdd-fundus-original.webp" alt="眼底照片原图"><img src="'+N+'ecdd-fundus-masked.webp" alt="遮住圈内病灶"><img src="'+N+'ecdd-fundus-shifted.webp" alt="色块移到圈外"></div>'};
var seg=function(){return '<div class="seg">'+T.st.map(function(x,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+(!i)+'">'+x+'</button>'}).join('')+'</div>'};
var meter=function(){return '<div class="meter"><p class="cap"></p><div class="r"><div><span>'+T.std+'</span><em></em></div><i><b></b></i></div><div class="r own"><div><span>ECDD</span><em></em></div><i><b></b></i></div></div>'};
var gap=function(){var one=function(g,a,b){return '<section><h3>'+g[0]+'</h3><div class="cols"><span style="--v:'+a+'%"></span><span style="--v:'+b+'%"></span></div><div class="names"><span>'+g[1]+'</span><span>'+g[2]+'</span></div><p class="say">'+g[3]+'</p></section>'};return '<div class="gap">'+one(T.g1,92,22)+one(T.g2,58,48)+'</div>'};
var ph=function(n,a){return '<div class="ph"><img src="'+N+n+'.webp" alt="'+a+'"></div>'};
function set(i){document.querySelectorAll('.eye:not(.still)').forEach(function(e){e.dataset.s=i});
 document.querySelectorAll('.seg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.i==i)});
 document.querySelectorAll('.meter').forEach(function(m){m.querySelector('.cap').textContent=M[i][0];[].forEach.call(m.querySelectorAll('.r'),function(r,k){r.querySelector('em').textContent=M[i][k+1].toFixed(2)+'%';r.querySelector('b').style.width=M[i][k+1]+'%'})})}
function ready(start){document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){set(+b.dataset.i)}});set(start||0)}
