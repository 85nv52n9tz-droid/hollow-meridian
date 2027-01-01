// Small hand-pixelled inventory studies on a 24 x 24 grid.
const palette={k:'#140f23',b:'#6a3730',t:'#a55c38',g:'#e69c4c',l:'#ffdf89',w:'#fff7cf',d:'#142939',s:'#25526a',a:'#418ca4',m:'#89e0d2'}
const drawings={
 'Iron scrap':[
 '........kkkk......','.....kkktttgk.....','....kttgdssgk.....','...ktddassdgk.....','..ktdaamssdgk.....','..ktsamsddgk......','...ktsdgk.........','.....kkk..........'],
 'Quartz shard':[
 '........kk........','.......kwwk.......','......kwmmak......','.....kwmaasdk.....','....kmaasssddk....','....kmassssdk.....','.....kaasdkk......','......kddk........','.......kk.........'],
 'Miner’s keepsake':[
 '.......kkkk.......','......kgllgk......','.......kttk.......','....kkkgggkkk.....','...kwwlgggllwk....','...klgsmsdgllk....','...kggmamsgggk....','...klgsmadgllk....','...kgglgggllgk....','....kkkkkkkkk.....'],
 'Saltforged blade':[
 '..............kkk.','.............kwsk.','............kwssk.','...........kwssk..','..........kwssk...','.........kwssk....','........kwssk.....','.......kwssk......','......kwssk.......','...k..ksskk.......','...kgkgsk.........','....kgggk.........','....ktkgk.........','...ktk..k.........','..kbgk............','...kkk............'],
 'Quartz lantern staff':[
 '..........kkkk....','.........kgllgk...','........kgwmmgk...','........kgmadgk...','.........kgdgk....','..........kggk....','.........ktgk.....','........ktgk......','.......ktgk.......','......ktgk........','.....ktgk.........','....ktgk..........','...ktgk...........','..ktgk............','.ktgk.............','..kk..............'],
 'Ridgewalker boots':[
 '...kkkkkkk........','...kgaasgk........','...ktsadgk........','...ktsadgk........','...kgggggk........','...ktbbgkkk.......','...ktbbgttkkk.....','...ktbbbbtttgk....','...kgggggggggk....','....kkkkkkkkkk....'],

 'Foothill compass blade':[
 '...............kk.','..............ksk.','.............ksak.','............ksak..','...........ksak...','..........ksak....','.........ksak.....','........ksak......','.......ksak.......','..kk..ksak........','..kgkksak.........','...kgkkk..........','....kgkk..........','...ktkgk..........','..ktkk............','.kgkk.............','kkk...............'],
 'Ridgewood pole':[
 '...............kk.','..............ktk.','.............kgk..','............ktk...','...........ktk....','..........ktk.....','.........ktk......','........kgk.......','.......ktk........','......ktk.........','.....ktk..........','....ktk...........','...kgk............','..ktk.............','.ktk..............','ktk...............','kk................'],
 'Iron scrap':['..................','.....kkkkkk.......','....ksaaaskk......','...kssaaddskk.....','..ksadsaassdsk....','..kddsaassdsdk....','...ksdssdasdk.....','....kddskkkkk.....','.....kkkk.........'],
 'Quartz shard':['......kkk.........','.....kmwakk.......','....kmwmasdk......','...kmwmassddk.....','...kmmasasdk......','....kmasadk.......','.....kaddk........','......kkk.........'],
 'Wispglass talisman':[
 '.......kkkk.......','......kgllgk......','......kggtgk......','.......kttk.......','......kkggkk......','.....kglddgkk.....','....kgldmaadgk....','...kgldmmaasdgk...','...kgddmwaasdgk...','...kgdmwwasdggk...','....kgdaaasdgk....','.....kgassdgk.....','......kgddgk......','.......kggk.......','........kk........'],
 'Wayfarer cap':[
 '......kkkkkk......','....kkglltbbkk....','...kgwgggttbbbk...','..kgltsssgttbbbk..','..kgtassssgtbbbk..','.kgtaassssdgtbbbk.','.kttaassdddgtbbbk.','.kgtssdddddgttbbk.','.kbbttggggttbbkkk.','kgggllggggggggtbk.','ktllggtttttbkbbbk.','.ktttbbkkkk.ktbbk.','..kkkkk.....kgbbk.','............ktbk..','.............kk...'],
 'Brass buckler':[
 '......kkkkkk......','....kkglllggkk....','..kkllgggttttbkk..','..klgtbkkkbbbtgk..','.klgksaaaaassktbk.','.klksamsssssddkgt.','klgkasdkkkkdsdkgtk','klgkasakllgkddkgtk','kggksaklwlgkddkgtk','kgtksdkglltkddkgtk','kgtksddkggkdddkttk','.ktgkdddkkdddkgtk.','.kttbkddddddkbgtk.','..ktgbkkkkkkbgtk..','...kttggggggttk...','....kkttttttkk....','......kkkkkk......'],
 'Towpath boots':[
 '.kkkkkkkkkk.......','.kglllgggtk.......','..ktgtbbbk........','..ktgtbbbk........','..kttbbkkkkkkkkkk.','..kggggklgggggttk.','..ktbkbktgtbbbbk..','..ktbkbktgtbbbbk..','..ktbbkktgtbbbbk..','..ktbbkkgggllggk..','.ktgbbkktbbggtbk..','.ktbbbkktgtbbbtbk.','.kggggkktgtbbbtgkk','..kkkkkttbbbbbbtggk','......kggggggggggtk','......kbbkbbkbbkbbk','.......kkkkkkkkkkk.']
}
export function fieldIcon(canvas,id){
 const art=drawings[id];if(!art)return false
 const c=canvas.getContext('2d')
 art.forEach((line,y)=>[...line].forEach((k,x)=>{if(palette[k]){c.fillStyle=palette[k];c.fillRect(x+3,y+3,1,1)}}))
 return true
}
