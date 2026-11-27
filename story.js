const MONSTERS = [
  {id:'shadow',name:'缝影',type:'影子寄生型',risk:'低',chapter:0,image:'shadow',quote:'你刚刚想起来的事，去了哪里？',appearance:'无固定轮廓，由破碎黑影与旧布料缝线拼成，边缘持续融化。',ability:'跟随目标影子移动，偷走刚刚想起的事。',weakness:'强光直射，影子被照亮后溃散。',rule:'先记录，再回想。留意脚下多出来的影子。'},
  {id:'echo',name:'回音胃',type:'声音捕食型',risk:'中',chapter:1,image:'echo',quote:'你听见的呼唤，未必来自正在等你的人。',appearance:'人形外观，嘴巴紧闭，胸口存在潮湿翕动的软口。',ability:'吞入声音，反复回放争吵、哭泣与呼唤，混淆感知。',weakness:'持续沉默会逐渐萎缩。',rule:'不要急着回应。沉默，也可以是一种行动。'},
  {id:'servant',name:'空壳侍者',type:'愿望执行型',risk:'中高',chapter:2,image:'servant',quote:'它会完成你的命令。以它理解的方式。',appearance:'旧制服人偶，面部无五官，双手保持托举姿势。',ability:'无条件完成指令，但会曲解其中某个词。',weakness:'无人下达命令时原地静止。',rule:'发出指令以前，想一想其中每一个词。'},
  {id:'worm',name:'刻度虫',type:'数值侵蚀型',risk:'高',chapter:3,image:'worm',quote:'还有多少时间？不要让它替你丈量。',appearance:'细长透明蠕虫，体表布满细密标尺刻度，成群活动。',ability:'钻进缝隙标记目标，使记忆、身高与剩余时间逐渐变短。',weakness:'无法丈量没有边界的事物。',rule:'它丈量的不只是长度。原卡中的弱点，仍有待故事继续探索。'},
  {id:'actor',name:'拾骨戏子',type:'执念表演型',risk:'中',chapter:4,image:'actor',quote:'这一回，请你看完。',appearance:'骨骼拼凑，披褪色戏服，动作带程式化戏曲身段。',ability:'演出勾出人心底遗憾，困住目标不愿离开。',weakness:'有人完整看完一出戏后，会放下执念散去。',rule:'看完一出戏。让那个无法重来的时刻，走到结尾。'},
  {id:'tide',name:'忘潮',type:'概念抹除型',risk:'极高',chapter:5,image:'tide',quote:'当一个名字失去意义，人还在那里吗？',appearance:'流动灰雾，像缓慢上涨的死水，无固定实体。',ability:'抹去区域内对词语、情绪与人物存在的认知。',weakness:'用文字反复记录并记住，可抵抗侵蚀。',rule:'写下名字，反复确认。纸上的记录，需要有人记住。'}
];
