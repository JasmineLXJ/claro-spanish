(function(root,factory){if(typeof module==='object')module.exports=factory(require('./topic-data.js'),require('./topic-data-two.js'),require('./topic-reading.js'),require('./topic-reading-two.js'));else root.ClaroCatalog=factory(root.ClaroTopic,root.ClaroTopicTwo,root.ClaroReading,root.ClaroReadingPairsTwo);})(typeof globalThis!=='undefined'?globalThis:this,function(first,second,reader,secondPairs){
'use strict';
const lessons=[
 {value:'1',label:'第一组 · 咖啡店初遇',storageKey:'claro-barcelona-lesson-v2',data:first,reading:reader,ui:{line1:'一杯咖啡，',line2:'聊起第一句西语。',intro:'第一次到巴塞罗那，Jasmine 走进 Wendy 的咖啡店。从点一杯咖啡，到聊聊名字、家乡和工作——跟着她们，用简单的西语认识一个新朋友。',goals:['打招呼与礼貌点单','介绍名字、国籍和工作','听不懂时，开口求助'],lessonTitle:'在咖啡店，认识一个新朋友',documentTitle:'Claro · 巴塞罗那的第一杯咖啡',searchPlaceholder:'搜索中文、西语或英文，如：咖啡 / tener',art:'coffee'}},
 {value:'2',label:'第二组 · 高迪一日漫步',storageKey:'claro-barcelona-gaudi-lesson-v1',scrollKey:'claro-learn-pages-scroll:gaudi',data:second,reading:reader.create(secondPairs),ui:{line1:'沿着街道，',line2:'走进高迪的世界。',intro:'离开 Wendy 的咖啡店，Jasmine 想看看高迪的建筑。聊聊门票、时间和参观安排，从巴特罗之家走到米拉之家，再去酒店附近的圣家堂。',goals:['安排路线、门票和参观时间','表达想做什么、为什么和为了什么','介绍一个地方，问清具体信息'],lessonTitle:'离开咖啡店，去看高迪',documentTitle:'Claro · 高迪一日漫步',searchPlaceholder:'搜索中文、西语或英文，如：门票 / querer',art:'route'}}
];
return {lessons,get(value){return lessons.find(l=>l.value===String(value))||lessons[0];}};
});
