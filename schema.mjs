// Shared by the form preview and Pages CMS. The editable files are in content/.
const req = (name,label,type='string',more={}) => ({name,label,type,required:true,...more});
const opt = (name,label,type='string',more={}) => ({name,label,type,...more});
const img = (name,label) => req(name,label,'image');
const file = (name,label,fields) => ({name,label,type:'file',path:'content/'+name+'.json',format:'json',fields});
const listTitle=name=>name==='members'?'{name}':name==='gallery'?'{title} {caption}':'{title}';
const many = (name,label,fields) => file(name,label,[
  {name:'items',label,type:'object',
   description:'첫 항목 위에 넣으려면 Item 1의 ⋯ 메뉴에서 Insert above를 선택하세요.',
   list:{collapsible:{collapsed:false,summary:'Item {index} · '+listTitle(name)}},
   fields}
]);
const link = opt('link','원문 링크','string',{description:'https://로 시작하는 전체 주소 또는 DOI를 입력하세요.'});
const entry = [req('title','제목','text'),req('details','저자 · 행사명 또는 출원 정보','text'),link];
export const schema={
 media:{input:'public/media',output:'/media'},
 content:[
 file('home','홈페이지',[req('title','메인 제목'),req('subtitle','연구실 정식 명칭'),img('image','대표 이미지'),req('introduction','연구실 소개','text',{description:'문단 사이에 빈 줄을 넣으세요.'}),req('newsTitle','소식 제목'),req('newsSubtitle','소식 부제')]),
 many('news','연구실 소식',[req('title','소식 제목'),req('date','날짜'),opt('description','내용','text'),opt('image','관련 사진','image'),link]),
 file('recruit','모집 공지',[opt('enabled','처음 방문할 때 공지 표시','boolean'),req('heading','모집 안내'),opt('subtitle','영문 안내'),req('fieldTitle','분야 제목'),req('fields','모집 분야 · 한 줄에 하나씩','text'),req('closing','맺음말'),opt('closingEn','영문 맺음말')]),
 file('professor','교수님',[req('name','성함 및 직함'),img('photo','프로필 사진'),opt('intro','인사말','text'),req('office','연구실 위치','text'),req('education','학력 · 한 줄에 하나씩','text')]),
 many('members','연구원',[
   req('name','성명'),req('group','분류','select',{options:{values:['Ph.D.','M.S.','Undergraduate']}}),req('degree','학위 과정'),opt('role','직책'),opt('photo','프로필 사진','image'),opt('email','공개 이메일'),
   opt('phone','공개 전화번호 · 상세창 전용','string',{description:'비워 두면 표시되지 않습니다. 공개에 동의한 번호만 입력하세요. 게시하면 GitHub 저장소와 변경 이력에도 남습니다.'}),
   opt('education','학력 · 한 줄에 하나씩','text'),opt('interests','연구 분야 · 한 줄에 하나씩','text'),
   opt('research','상세창의 연구 실적','text'),
   opt('researchHighlight','논문에서 굵게 표시할 텍스트','text',{description:'위 연구 실적에서 강조할 부분을 그대로 복사해 한 줄에 하나씩 입력하세요. 쉼표와 마침표도 포함할 수 있습니다. 비우면 강조하지 않습니다.'}),
   opt('patents','상세창의 특허','text'),
   opt('patentHighlight','특허에서 굵게 표시할 텍스트','text',{description:'위 특허에서 강조할 이름이나 문구를 그대로 복사해 한 줄에 하나씩 입력하세요. 비우면 강조하지 않습니다.'})
 ]),
 many('research','연구 주제',[req('title','연구 제목'),req('description','연구 설명','text'),opt('image1','대표 그림','image'),opt('image2','추가 그림 1','image'),opt('image3','추가 그림 2','image'),opt('image4','추가 그림 3','image')]),
 many('journals','학술지 논문',[req('title','논문 제목','text'),req('authors','저자 전체','text'),req('journal','저널 · 권(호) · 쪽 · 연도'),opt('highlight','추가로 굵게 표시할 저자'),link]),
 many('patent','특허',[
   entry[0],req('details','발명자 · 출원 정보','text'),
   opt('highlight','굵게 표시할 발명자 이름','text',{description:'위 발명자 정보에서 이름을 그대로 복사해 한 줄에 한 명씩 입력하세요. 비우면 이름을 강조하지 않습니다.'}),link
 ]),many('conference','학회 발표',entry),
 many('gallery','갤러리',[
   req('title','날짜 또는 제목','string',{description:'예시 2026/10/02. 네 자리 연도를 읽어 탭을 자동으로 만듭니다.'}),
   opt('caption','행사명 또는 설명'),
   opt('year','분류 연도','string',{description:'제목에 연도가 없거나 다른 연도로 분류할 때만 네 자리 연도를 입력하세요.',pattern:'^(?:[0-9]{4})?$'}),
   img('image','첫 번째 사진'),
   opt('photos','추가 사진','image',{options:{multiple:true,unique:true},description:'한 번에 여러 장을 선택할 수 있습니다. 첫 번째 사진 아래에 순서대로 표시됩니다.'}),
   opt('cover','목록 대표 사진','image',{description:'미디어에서 대표 사진 한 장을 선택하세요. 비워 두면 첫 번째 사진을 사용합니다. 본문 순서는 바뀌지 않습니다.'}),
   opt('thumbRatio','미리보기 비율','string',{"description":"빈칸은 4:3입니다. 원본 또는 3:4, 1:1, 16:9처럼 가로:세로를 적으세요. 1:4부터 4:1까지 지원합니다."}),
   opt('thumbFill','미리보기 틀 가득 채우기','boolean',{"default":false,"description":"끄면 사진 전체가 들어갑니다. 켜면 여백을 없애기 위해 일부가 잘릴 수 있습니다."}),
   opt('thumbZoom','미리보기 배율 (%)','number',{"default":100,"options":{"min":25,"max":300},"description":"기본 100. 사진을 작게 하려면 80, 확대하려면 120처럼 입력하세요."}),
   opt('thumbX','가로 위치 (%)','number',{"default":50,"options":{"min":0,"max":100},"description":"왼쪽 0 · 가운데 50 · 오른쪽 100. 가로로 잘리거나 여백이 있을 때 적용됩니다."}),
   opt('thumbY','세로 위치 (%)','number',{"default":50,"options":{"min":0,"max":100},"description":"위 0 · 가운데 50 · 아래 100. 얼굴 위쪽이 잘리면 값을 낮춰 보세요."})
 ]),
 file('contact','연락처와 공통 이미지',[req('email','대표 이메일'),req('phone','대표 전화번호'),req('address','주소'),req('map','지도 위치 · 위도,경도 또는 주소'),req('department','학부명'),req('departmentUrl','학부 홈페이지'),req('college','대학명'),req('collegeUrl','대학 홈페이지'),req('university','학교명'),img('logo','로고'),img('image','Contact 배경'),img('membersCover','Members 배경'),img('researchCover','Research 배경'),img('publicationsCover','Publications 배경'),img('galleryCover','Gallery 배경')])
 ]};

