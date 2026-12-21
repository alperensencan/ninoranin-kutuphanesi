import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Book = {
  id: string; title: string; author: string; genre: string;
  pages: string[]; updatedAt: number; cover: number;
};
const KEY = 'ninora-books-v1';
const palette = ['#E9A9BE','#D9B5C8','#E8C5B5','#C9B8D9','#E6C9D5'];
const now = () => Date.now();

export default function App() {
  const [books,setBooks] = useState<Book[]>([]);
  const [loaded,setLoaded] = useState(false);
  const [screen,setScreen] = useState<'library'|'editor'|'create'>('library');
  const [activeId,setActiveId] = useState<string|null>(null);
  const [page,setPage] = useState(0);
  const [title,setTitle] = useState('');
  const [author,setAuthor] = useState('');
  const [genre,setGenre] = useState('Roman');
  const [search,setSearch] = useState('');

  useEffect(()=>{ (async()=>{
    try { const raw=await AsyncStorage.getItem(KEY); if(raw) setBooks(JSON.parse(raw)); }
    catch { Alert.alert('Bir sorun oluştu','Kitaplar okunamadı.'); }
    setLoaded(true);
  })(); },[]);
  useEffect(()=>{ if(loaded) AsyncStorage.setItem(KEY,JSON.stringify(books)).catch(()=>{}); },[books,loaded]);

  const active = books.find(b=>b.id===activeId) || null;
  const filtered = useMemo(()=>books.filter(b=>b.title.toLocaleLowerCase('tr').includes(search.toLocaleLowerCase('tr'))),[books,search]);

  const createBook=()=>{
    const clean=title.trim();
    if(!clean){Alert.alert('Kitabına bir isim ver','Kitap adı boş kalmasın.');return;}
    const b:Book={id:String(now()),title:clean,author:author.trim()||'Ninora',genre,pages:[''],updatedAt:now(),cover:books.length%palette.length};
    setBooks(prev=>[b,...prev]); setActiveId(b.id); setPage(0); setTitle(''); setAuthor(''); setScreen('editor');
  };
  const updatePage=(value:string)=>{
    if(!active)return;
    setBooks(prev=>prev.map(b=>b.id===active.id?{...b,pages:b.pages.map((p,i)=>i===page?value:p),updatedAt:now()}:b));
  };
  const changePage=(next:number)=>{
    if(!active)return;
    if(next<0){setPage(0);return;}
    if(next>=active.pages.length){
      setBooks(prev=>prev.map(b=>b.id===active.id?{...b,pages:[...b.pages,''],updatedAt:now()}:b));
    }
    setPage(next);
  };
  const openBook=(b:Book)=>{setActiveId(b.id);setPage(Math.max(0,b.pages.length-1));setScreen('editor');};
  const deleteBook=(b:Book)=>{
    Alert.alert('Kitap silinsin mi?',`“${b.title}” kalıcı olarak silinecek.`,[
      {text:'Vazgeç',style:'cancel'},
      {text:'Sil',style:'destructive',onPress:()=>{setBooks(prev=>prev.filter(x=>x.id!==b.id));if(activeId===b.id){setActiveId(null);setScreen('library');}}}
    ]);
  };
  const dateLabel=(t:number)=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
  const countWords=(s:string)=>s.trim()?s.trim().split(/\s+/).length:0;

  if(!loaded) return <SafeAreaView style={s.safe}><Text style={s.loading}>Ninora'nın Kütüphanesi açılıyor…</Text></SafeAreaView>;

  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="dark-content" backgroundColor="#FFF4F7"/>
    {screen==='library' && <View style={s.flex}>
      <View style={s.header}>
        <Text style={s.eyebrow}>KÜÇÜK BİR DÜŞ DÜNYASI</Text>
        <Text style={s.brand}>Ninora'nın{'\n'}Kütüphanesi</Text>
        <Text style={s.sub}>Hikâyelerin burada hayat bulsun. ♡</Text>
      </View>
      <View style={s.libraryTop}>
        <View><Text style={s.sectionTitle}>Kitaplığım</Text><Text style={s.muted}>{books.length} kitap · Sana ait bir dünya</Text></View>
        <View style={s.countBubble}><Text style={s.countText}>{books.length}</Text></View>
      </View>
      <TextInput value={search} onChangeText={setSearch} placeholder="  Kitaplarında ara…" placeholderTextColor="#B99AA7" style={s.search}/>
      <ScrollView contentContainerStyle={s.bookGrid}>
        {filtered.length===0 ? <View style={s.empty}>
          <Text style={s.emptyIcon}>♡</Text><Text style={s.emptyTitle}>{books.length===0?'İlk hikâyeni yazmaya ne dersin?':'Aradığın kitap burada değil.'}</Text>
          <Text style={s.muted}>{books.length===0?'Sağ alttaki + ile ilk kitabını oluştur.':'Başka bir kitap adı deneyebilirsin.'}</Text>
        </View> : filtered.map((b)=>(
          <TouchableOpacity key={b.id} style={s.bookCard} onPress={()=>openBook(b)} onLongPress={()=>deleteBook(b)} activeOpacity={0.85}>
            <View style={[s.cover,{backgroundColor:palette[b.cover%palette.length]}]}>
              <Text style={s.coverOrnament}>✧</Text><Text style={s.coverTitle}>{b.title}</Text><View style={s.coverLine}/><Text style={s.coverAuthor}>{b.author}</Text><Text style={s.coverOrnamentBottom}>❀</Text>
            </View>
            <Text numberOfLines={1} style={s.bookName}>{b.title}</Text>
            <Text style={s.bookMeta}>{b.pages.length} sayfa · {dateLabel(b.updatedAt)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TouchableOpacity style={s.fab} onPress={()=>setScreen('create')} activeOpacity={0.85}><Text style={s.fabPlus}>＋</Text></TouchableOpacity>
      <Text style={s.footer}>Özel kütüphanen · Yalnızca bu cihazda</Text>
    </View>}

    {screen==='create' && <KeyboardAvoidingView style={s.flex} behavior={Platform.OS==='ios'?'padding':undefined}>
      <View style={s.topBar}><TouchableOpacity onPress={()=>setScreen('library')}><Text style={s.back}>‹  Kütüphane</Text></TouchableOpacity><Text style={s.topLabel}>YENİ BİR HİKÂYE</Text></View>
      <ScrollView contentContainerStyle={s.form}>
        <Text style={s.formTitle}>Yeni kitabın{'\n'}seni bekliyor. ♡</Text>
        <Text style={s.label}>KİTABIN ADI</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="Örn. Yarım Kalan Bahar" placeholderTextColor="#C6AAB5" style={s.input}/>
        <Text style={s.label}>YAZAR</Text>
        <TextInput value={author} onChangeText={setAuthor} placeholder="Ninora" placeholderTextColor="#C6AAB5" style={s.input}/>
        <Text style={s.label}>KİTAP TÜRÜ</Text>
        <View style={s.genreRow}>{['Roman','Hikâye','Şiir','Günlük','Diğer'].map(g=><TouchableOpacity key={g} onPress={()=>setGenre(g)} style={[s.genre,{backgroundColor:genre===g?'#E9A9BE':'#FFF'}]}><Text style={[s.genreText,genre===g&&{color:'#fff'}]}>{g}</Text></TouchableOpacity>)}</View>
        <View style={s.previewCover}><Text style={s.previewStar}>✧</Text><Text style={s.previewTitle}>{title.trim()||'Kitabının Adı'}</Text><View style={s.coverLine}/><Text style={s.previewAuthor}>{author.trim()||'Ninora'}</Text></View>
        <TouchableOpacity style={s.primary} onPress={createBook}><Text style={s.primaryText}>Kitabımı oluştur  →</Text></TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>}

    {screen==='editor' && active && <KeyboardAvoidingView style={s.flex} behavior={Platform.OS==='ios'?'padding':undefined}>
      <View style={s.editorHeader}>
        <TouchableOpacity onPress={()=>setScreen('library')}><Text style={s.back}>‹  Kitaplık</Text></TouchableOpacity>
        <View style={s.editorHeading}><Text numberOfLines={1} style={s.editorTitle}>{active.title}</Text><Text style={s.saved}>●  Cihazına kaydediliyor</Text></View>
        <TouchableOpacity onPress={()=>deleteBook(active)}><Text style={s.more}>•••</Text></TouchableOpacity>
      </View>
      <View style={s.paperWrap}>
        <View style={s.paper}>
          <View style={s.paperTop}><Text style={s.paperBook}>{active.title.toLocaleUpperCase('tr')}</Text><Text style={s.paperNo}>— {page+1} —</Text></View>
          <TextInput
            multiline value={active.pages[page]??''} onChangeText={updatePage}
            placeholder="Hikâyen burada başlıyor…&#10;&#10;Kelimelerini özgür bırak."
            placeholderTextColor="#C7B8B0" style={s.writing}
            textAlignVertical="top" selectionColor="#C77E9B"
          />
          <View style={s.paperBottom}><Text style={s.paperHint}>NINORA'NIN KÜTÜPHANESİ</Text><Text style={s.paperNo}>{countWords(active.pages[page]??'')} kelime</Text></View>
        </View>
      </View>
      <View style={s.pageControls}>
        <TouchableOpacity style={[s.pageBtn,page===0&&s.disabled]} onPress={()=>changePage(page-1)} disabled={page===0}><Text style={s.pageBtnText}>‹  Önceki</Text></TouchableOpacity>
        <Text style={s.pageIndicator}>{page+1} / {active.pages.length}</Text>
        <TouchableOpacity style={s.nextBtn} onPress={()=>changePage(page+1)}><Text style={s.nextText}>Sonraki  ›</Text></TouchableOpacity>
      </View>
      <Text style={s.editorFoot}>Sayfaların otomatik olarak bu cihaza kaydedilir. ♡</Text>
    </KeyboardAvoidingView>}
  </SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:'#FFF4F7'},flex:{flex:1},loading:{marginTop:80,textAlign:'center',color:'#9D6D82'},
 header:{paddingHorizontal:25,paddingTop:23,paddingBottom:22,backgroundColor:'#FBE7EE',borderBottomLeftRadius:30,borderBottomRightRadius:30},
 eyebrow:{fontSize:10,letterSpacing:3,color:'#B77C94',fontWeight:'700',marginBottom:12},
 brand:{fontSize:34,lineHeight:39,color:'#74495B',fontFamily:Platform.OS==='ios'?'Georgia':'serif'},
 sub:{fontSize:13,color:'#A47789',marginTop:10,fontStyle:'italic'},
 libraryTop:{paddingHorizontal:23,paddingTop:23,paddingBottom:13,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 sectionTitle:{fontSize:21,color:'#70495A',fontFamily:Platform.OS==='ios'?'Georgia':'serif'},
 muted:{fontSize:12,color:'#B18D9B',marginTop:4},
 countBubble:{width:35,height:35,borderRadius:18,backgroundColor:'#F2D5E0',alignItems:'center',justifyContent:'center'},
 countText:{color:'#9B627B',fontWeight:'700'},
 search:{marginHorizontal:22,marginBottom:15,height:43,borderRadius:14,backgroundColor:'#fff',borderWidth:1,borderColor:'#F2E1E7',color:'#765463',fontSize:13},
 bookGrid:{paddingHorizontal:21,paddingBottom:110,flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-start',gap:16},
 bookCard:{width:'46%',marginBottom:3},
 cover:{height:185,borderRadius:5,padding:13,alignItems:'center',justifyContent:'center',borderLeftWidth:5,borderLeftColor:'rgba(117,65,87,0.16)',elevation:3,shadowColor:'#9D6C7F',shadowOpacity:0.12,shadowRadius:7,shadowOffset:{width:2,height:4}},
 coverOrnament:{fontSize:20,color:'rgba(255,255,255,0.9)',marginBottom:13},
 coverTitle:{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:18,color:'#fff',textAlign:'center',lineHeight:23},
 coverLine:{width:32,height:1,backgroundColor:'rgba(255,255,255,0.75)',marginVertical:10},
 coverAuthor:{fontSize:10,color:'#fff',letterSpacing:1},
 coverOrnamentBottom:{position:'absolute',bottom:9,fontSize:17,color:'rgba(255,255,255,0.8)'},
 bookName:{marginTop:9,fontSize:13,color:'#775263',fontWeight:'600'},
 bookMeta:{fontSize:10,color:'#B18D9B',marginTop:3},
 empty:{width:'100%',alignItems:'center',paddingTop:65},emptyIcon:{fontSize:46,color:'#DDA9BC'},emptyTitle:{fontSize:16,color:'#865B6D',marginTop:13,fontFamily:Platform.OS==='ios'?'Georgia':'serif'}, 
 fab:{position:'absolute',right:23,bottom:38,width:61,height:61,borderRadius:31,backgroundColor:'#D98EAA',alignItems:'center',justifyContent:'center',elevation:6,shadowColor:'#9D6078',shadowOpacity:0.25,shadowRadius:8,shadowOffset:{width:0,height:4}},
 fabPlus:{fontSize:37,color:'#fff',lineHeight:42,marginTop:-3},footer:{position:'absolute',bottom:12,alignSelf:'center',fontSize:10,color:'#C3A1AE'},
 topBar:{paddingHorizontal:22,paddingTop:12,paddingBottom:17,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 back:{fontSize:14,color:'#A96F87'},topLabel:{fontSize:9,letterSpacing:2,color:'#C08BA0',fontWeight:'700'},
 form:{padding:25,paddingTop:18,paddingBottom:45},formTitle:{fontSize:31,lineHeight:38,color:'#74495B',fontFamily:Platform.OS==='ios'?'Georgia':'serif',marginBottom:30},
 label:{fontSize:10,letterSpacing:2,color:'#B27D92',fontWeight:'700',marginBottom:9,marginTop:18},
 input:{height:49,backgroundColor:'#fff',borderRadius:13,paddingHorizontal:15,color:'#765463',borderWidth:1,borderColor:'#F0DDE5'},
 genreRow:{flexDirection:'row',flexWrap:'wrap',gap:8},genre:{paddingHorizontal:14,paddingVertical:10,borderRadius:20,borderWidth:1,borderColor:'#F0DDE5'},genreText:{fontSize:12,color:'#9C7182'},
 previewCover:{alignSelf:'center',marginTop:28,width:145,height:190,backgroundColor:'#E9A9BE',borderRadius:4,alignItems:'center',justifyContent:'center',padding:15,elevation:4,borderLeftWidth:5,borderLeftColor:'#CE8AA4'},
 previewStar:{fontSize:20,color:'#fff',marginBottom:15},previewTitle:{fontSize:19,color:'#fff',textAlign:'center',fontFamily:Platform.OS==='ios'?'Georgia':'serif'},previewAuthor:{fontSize:10,color:'#fff',marginTop:2},
 primary:{height:53,backgroundColor:'#D98EAA',borderRadius:16,alignItems:'center',justifyContent:'center',marginTop:28},primaryText:{fontSize:15,color:'#fff',fontWeight:'700'},
 editorHeader:{paddingHorizontal:19,paddingTop:9,paddingBottom:15,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
 editorHeading:{alignItems:'center',flex:1,paddingHorizontal:10},editorTitle:{fontSize:15,color:'#70495A',fontFamily:Platform.OS==='ios'?'Georgia':'serif'},saved:{fontSize:9,color:'#B28A9A',marginTop:4},more:{fontSize:19,color:'#A96F87',paddingHorizontal:6},
 paperWrap:{flex:1,paddingHorizontal:17,paddingTop:8,paddingBottom:10},
 paper:{flex:1,backgroundColor:'#FFFEFC',borderRadius:5,paddingHorizontal:23,paddingTop:22,paddingBottom:15,borderWidth:1,borderColor:'#F0E6DF',elevation:3,shadowColor:'#9E7783',shadowOpacity:0.12,shadowRadius:8,shadowOffset:{width:0,height:3}},
 paperTop:{flexDirection:'row',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:'#F0E8E2',paddingBottom:12},paperBook:{fontSize:8,letterSpacing:1.5,color:'#B99BA3'},paperNo:{fontSize:10,color:'#C5AEB3'},
 writing:{flex:1,fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:17,lineHeight:29,color:'#594B4A',paddingTop:18,paddingHorizontal:0},
 paperBottom:{borderTopWidth:1,borderTopColor:'#F0E8E2',paddingTop:10,flexDirection:'row',justifyContent:'space-between'},paperHint:{fontSize:7,letterSpacing:1.5,color:'#C5AEB3'},
 pageControls:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:22,paddingVertical:13},
 pageBtn:{paddingVertical:12,paddingHorizontal:15,borderRadius:20,backgroundColor:'#F4E2E9'},disabled:{opacity:0.35},pageBtnText:{fontSize:12,color:'#9D6D82'},pageIndicator:{fontSize:12,color:'#A98493'},nextBtn:{paddingVertical:12,paddingHorizontal:17,borderRadius:20,backgroundColor:'#D98EAA'},nextText:{fontSize:12,color:'#fff',fontWeight:'700'},
 editorFoot:{textAlign:'center',fontSize:10,color:'#C3A1AE',paddingBottom:12}
});