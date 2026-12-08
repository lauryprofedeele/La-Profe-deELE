# Inventario de datos de Teacher Hub

Generado con `herramientas/inventario.mjs` desde la copia de IndexedDB (fuente principal).
Solo nombres de campos y tipos; ningún valor. `→x` = el valor coincide con un id de la entidad x. `{id}` = mapa indexado por id.

| Sección | Tamaño | Contenido | Diferencia con localStorage |
|---|---|---|---|
| `students` | 4822 KB | 17 elem. | difiere (LS: 15 elem.) |
| `cfg` | 1174 KB | 32 claves | difiere (LS: 32 claves) |
| `sver` | 755 KB | 1 claves (mapa por id) | solo en IndexedDB |
| `nbx` | 599 KB | 229 elem. | difiere (LS: 203 elem.) |
| `wbo` | 591 KB | 13 claves | difiere (LS: 11 claves) |
| `sreg` | 284 KB | 2 claves (mapa por id) | solo en IndexedDB |
| `tasks` | 95 KB | 1 elem. | = |
| `nts` | 22 KB | 57 elem. | difiere (LS: 50 elem.) |
| `sdraw` | 8 KB | 1 claves | = |
| `voc` | 7 KB | 5 elem. | difiere (LS: 5 elem.) |
| `nbpArc` | 6 KB | 23 elem. | = |
| `ntf` | 3 KB | 18 claves | difiere (LS: 16 claves) |
| `hist` | 2 KB | 5 claves (mapa por id) | difiere (LS: 4 claves (mapa por id)) |
| `events` | 2 KB | 5 elem. | difiere (LS: 3 elem.) |
| `notes` | 2 KB | 10 elem. | = |
| `classes` | 1 KB | 4 elem. | difiere (LS: 5 elem.) |
| `cur` | 1 KB | 6 claves | difiere (LS: 4 claves) |
| `sm` | 1 KB | 8 claves | difiere (LS: 6 claves) |
| `bacc` | 1 KB | 7 claves | = |
| `users` | 1 KB | 4 elem. | difiere (LS: 4 elem.) |
| `ann` | 0 KB | 0 claves | = |
| `share` | 0 KB | 1 claves (mapa por id) | = |
| `sr` | 0 KB | 3 elem. | difiere (LS: 2 elem.) |
| `ss` | 0 KB | 0 elem. | = |
| `routes` | 0 KB | 4 claves (mapa por id) | difiere (LS: 4 claves (mapa por id)) |
| `scripts` | 0 KB | 1 claves (mapa por id) | difiere (LS: 2 claves (mapa por id)) |
| `rec` | 0 KB | 3 elem. | difiere (LS: 3 elem.) |
| `cn` | 0 KB | 0 elem. | = |
| `svw` | 0 KB | 13 claves | difiere (LS: 5 claves) |
| `scq` | 0 KB | 1 claves (mapa por id) | solo en IndexedDB |
| `scsp` | 0 KB | 1 claves (mapa por id) | solo en IndexedDB |
| `scsn` | 0 KB | 1 claves (mapa por id) | solo en IndexedDB |
| `scn` | 0 KB | 1 claves (mapa por id) | solo en IndexedDB |
| `scxN` | 0 KB | 1 claves (mapa por id) | solo en IndexedDB |
| `wbs` | 0 KB | 1 claves | = |
| `annMig` | 0 KB | 1 claves | = |
| `fav` | 0 KB | 1 claves (mapa por id) | = |
| `last` | 0 KB | 2 claves (mapa por id) | difiere (LS: 2 claves (mapa por id)) |
| `lsess` | 0 KB | 1 claves (mapa por id) | difiere (LS: 1 claves (mapa por id)) |
| `sn` | 0 KB | 3 claves | = |
| `bsh` | 0 KB | 1 claves | = |
| `snv` | 0 KB | 3 claves | = |
| `breq` | 0 KB | 0 claves | = |
| `stn` | 0 KB | 0 claves | = |
| `tnt` | 0 KB | 0 claves | = |
| `cgn` | 0 KB | 1 claves | = |
| `ntMigd` | 0 KB | 11 claves (mapa por id) | = |
| `snW` | 0 KB | number | difiere (LS: number) |
| `snH` | 0 KB | number | = |
| `nmig` | 0 KB | boolean | = |
| `nmig2` | 0 KB | boolean | = |
| `nmig3` | 0 KB | boolean | = |
| `snAc` | 0 KB | 3 claves | = |
| `nmig4` | 0 KB | boolean | = |
| `nbm` | 0 KB | 3 elem. | difiere (LS: 3 elem.) |
| `nbIx` | 0 KB | 2 claves | difiere (LS: 2 claves) |
| `nbLast` | 0 KB | 7 claves | difiere (LS: 3 claves) |
| `nbPc` | 0 KB | 2 claves | = |
| `auColl` | 0 KB | boolean | = |
| `nbTbH` | 0 KB | boolean | = |
| `sorf` | 0 KB | 1 claves (mapa por id) | solo en IndexedDB |
| `auth` | 0 KB | 3 claves | difiere (LS: 3 claves) |

## Campos por sección

### `students`

[].id: texto→estudiante · [].name: texto · [].level: texto · [].goal: texto · [].native: texto · [].others: texto · [].ints[]: texto|vacío · [].notes: html|texto · [].since: texto · [].photo: imagen-base64|texto · [].spec: texto · [].freq: texto · [].draw[]: vacío · [].specs[]: texto|vacío · [].age: texto · [].born: texto · [].lives: texto · [].bd: texto · [].bday: texto · [].preplyUser: texto · [].bk.conf: boolean · [].bk.off: boolean · [].bk.mode: texto · [].bk.at: fecha · [].auto: boolean · [].src.type: texto · [].src.ids[]: texto · [].alias[]: vacío · [].bk.bookName: texto · [].src.origin: texto · [].src.names[]: texto · [].src.ical[]: texto · [].src.series[]: vacío

### `cfg`

name: texto · pub: texto · email: texto · tz: texto · about: texto · dur: texto · mode: texto · ws: texto · big: boolean · start: texto · datef: texto · theme: texto · photo: imagen-base64 · cover: texto · phone: texto · tmode: texto · accent: texto · tsz: texto · dens: texto · sfit: texto · brk: texto · intv: texto · wbGrid: boolean · wbSnap: boolean · wbTools[]: texto · remind: texto · country: texto · timef: texto · lang: texto · lastBk: texto · n.rem: boolean · n.msg: boolean · n.cal: boolean · n.week: boolean · n.ev: boolean · n.task: boolean · n.stu: boolean · gcal.status: texto · gcal.last: texto · gcal.acct: texto · gcal.err: texto · gcal.imp: number · gcal.chg: number · gcal.sum: texto · gcal.errs: number · gcal.autoNew: boolean · gcal.preplyOk: boolean

### `sver`

{id}[].id: texto · {id}[].at: number · {id}[].name: texto · {id}[].pages: number · {id}[].reg: null · {id}[].sl{id}.notes[]: object · {id}[].sl{id}.nts[]: object · {id}[].sl{id}.nbx[]: object · {id}[].sl{id}.voc[]: object · {id}[].sl{id}.wbo: object · {id}[].sl{id}.nbm[][]: texto→estudiante|texto→clase|texto · {id}[].ord.scq: null · {id}[].ord.scdel: null · {id}[].sorf[]: vacío

### `nbx`

[].id: texto · [].sid: texto|texto→estudiante · [].cid: texto→clase|texto · [].slide: number|null · [].sec: texto · [].pg: number · [].by: texto · [].vis: texto · [].at: number · [].upd: number · [].rot: number · [].t: texto · [].hl: boolean · [].pts[][]: number|null · [].c: texto · [].sw: number · [].pr: number · [].x: number · [].y: number · [].w: number · [].h: number · [].src: imagen-base64 · [].wr: texto · [].name: texto

### `wbo`

<clave>[]: vacío · <clave>[].t: texto · <clave>[].x: number · <clave>[].y: number · <clave>[].w: number · <clave>[].h: number · <clave>[].rev: boolean · <clave>[].cc: texto · <clave>[].id: texto · <clave>[].by: texto · <clave>[].txt: texto · <clave>[].c: texto · <clave>[].fs: number · <clave>[].b: boolean · <clave>[].i: boolean · <clave>[].un: boolean · <clave>[].hl: texto · <clave>[].al: texto · <clave>[].ff: texto · <clave>[].hop: number · <clave>[].pts[][]: number · <clave>[].op: number · <clave>[].src: imagen-base64 · <clave>[].ar: number · <clave>[].rot: number · <clave>[].rep: number

### `sreg`

{id}.vid: texto · {id}.name: texto · {id}.ids[]: texto · {id}.fp[].t: texto · {id}.fp[].g: texto · {id}.tn[]: imagen-base64

### `tasks`

[].id: texto→tarea · [].studentId: texto→estudiante · [].title: texto · [].instr: texto · [].due: texto · [].createdAt: number · [].att[].id: texto · [].att[].kind: texto · [].att[].name: texto|fecha · [].att[].url: texto · [].att[].thumb: texto|imagen-base64 · [].att[].taskId: texto→tarea · [].att[].sender: texto · [].att[].createdAt: number · [].att[].size: number · [].att[].mime: texto · [].att[].ext: texto · [].att[].pages: number · [].rel.t: texto · [].rel.cid: texto→clase · [].rel.si: null · [].status: texto · [].msgs[].id: texto · [].msgs[].from: texto · [].msgs[].text: texto · [].msgs[].att[]: vacío · [].msgs[].at: number · [].msgs[].editedAt: number · [].msgs[].att[].id: texto · [].msgs[].att[].kind: texto · [].msgs[].att[].name: texto · [].msgs[].att[].size: number · [].msgs[].att[].mime: texto · [].msgs[].att[].ext: texto · [].msgs[].att[].taskId: texto→tarea · [].msgs[].att[].sender: texto · [].msgs[].att[].createdAt: number · [].msgs[].sub: boolean · [].tSeen: number · [].sSeen: number · [].submittedAt: number · [].reviewedAt: number · [].feedback: texto · [].editedAt: number

### `nts`

[].id: texto · [].kind: texto · [].sid: texto→estudiante|texto · [].cid: texto→clase|texto · [].sess: null · [].slide: number|null · [].sec: texto · [].pgn: number · [].by: texto · [].text: texto · [].html: texto|html · [].vis: texto · [].at: number · [].upd: number

### `sdraw`

<clave>[].c: texto · <clave>[].w: number · <clave>[].p[][]: number

### `voc`

[].id: texto · [].sid: texto→estudiante · [].sess: null|texto · [].term: texto · [].mean: texto · [].lang: texto · [].ex: texto · [].cat: texto · [].cid: null|texto→clase · [].slide: null|number · [].img: imagen-base64 · [].aud: boolean · [].by: texto · [].updBy: texto · [].at: number · [].upd: number · [].dif: null|texto · [].aprendida: boolean · [].revs: number · [].lastRev: number

### `nbpArc`

[].id: texto · [].src: texto · [].sid: texto→estudiante · [].cid: texto→clase|null · [].sess: null|texto · [].slide: number|null · [].by: texto · [].text: texto · [].vis: texto · [].at: number · [].upd: number · [].mig: texto · [].kind: null|texto · [].html: html · [].sec: texto

### `ntf`

<clave>.sid: texto→estudiante · <clave>.type: texto · <clave>.cid: texto→clase|null · <clave>.msg: texto · <clave>.at: number · <clave>.doneAt: number · <clave>.out: texto · <clave>.hid: boolean · <clave>.man: texto · <clave>.tid: texto→tarea · <clave>.mid: texto · <clave>.sub: texto

### `hist`

{id}[].t: texto

### `events`

[].id: texto→evento · [].sid: texto→estudiante|texto · [].cid: texto · [].date: fecha · [].time: texto · [].dur: number · [].title: texto · [].source: texto · [].sync: texto · [].extId: texto · [].end: texto · [].kind: texto · [].color: texto · [].place: texto · [].link: texto · [].notes: texto · [].remind: texto · [].repeat: texto · [].unlinked: boolean · [].updatedAt: number · [].calId: texto · [].iCalUID: texto · [].recurringEventId: texto · [].status: texto · [].createdAt: number · [].bookName: texto · [].hist[].at: number · [].hist[].what: texto · [].hist[].from: fecha · [].autoCls: boolean · [].hist[]: vacío · [].cands[]: vacío · [].unsure: boolean

### `notes`

[].id: texto→nota · [].content: html|texto · [].visibility: texto · [].createdAt: number · [].updatedAt: number · [].scope: texto · [].authorType: texto · [].studentId: texto→estudiante · [].classId: texto→clase · [].slideId: number · [].primary: boolean

### `classes`

[].id: texto→clase · [].ord: number · [].title: texto · [].level: texto · [].dur: texto · [].diff: texto · [].pages: number · [].sum: texto · [].pdfName: texto

### `cur`

<clave>.studentId: texto→estudiante · <clave>.classId: texto→clase · <clave>.si: number · <clave>.total: number · <clave>.at: texto · <clave>.ts: number

### `sm`

<clave>.at: texto · <clave>.secs: number · <clave>.done: boolean · <clave>.last: number

### `bacc`

<clave>.status: texto · <clave>.perm: texto · <clave>.at: number · <clave>.from: number · <clave>.title: texto

### `users`

[].id: texto→usuario · [].identifier: texto · [].username: texto · [].role: texto · [].studentId: null|texto→estudiante · [].status: texto · [].salt: texto · [].hash: texto · [].createdAt: number · [].lastLogin: number · [].resetReq: number

### `ann`



### `share`

{id}.token: texto · {id}.perm: texto · {id}.at: number

### `sr`

[]: texto

### `ss`

[]: vacío

### `routes`

{id}.items[].cid: texto→clase · {id}.items[].st: texto · {id}.items[].doneAt: fecha · {id}.mods[].id: texto · {id}.mods[].title: texto · {id}.items[]: vacío

### `scripts`

{id}{id}: html|texto

### `rec`

[].label: texto · [].view: texto · [].x.cid: texto→clase · [].x.si: number · [].x.sid: texto→estudiante · [].x.modal: null

### `cn`

[]: vacío

### `svw`

list: boolean · slide: boolean · bar: boolean · x: boolean · pz: number · pn: number · hand: boolean · pct: number · pe: number · px: number · py: number · rw: number · fl.on: boolean · fl.min: boolean · fl.x: number · fl.y: number · fl.w: number

### `scq`

{id}[]: texto|number

### `scsp`

{id}.x1: boolean · {id}.s10: boolean · {id}.x2: boolean · {id}.s0: boolean · {id}.x6: boolean

### `scsn`

{id}.x1.n: number · {id}.x1.a: number · {id}.s10.n: number · {id}.s10.a: number · {id}.x2.n: number · {id}.x2.a: number · {id}.s0.n: number · {id}.s0.a: number · {id}.x6.n: number · {id}.x6.a: number

### `scn`

{id}.x1: texto · {id}.x2: texto · {id}.x3: texto · {id}.x6: texto

### `scxN`

{id}: number

### `wbs`

<clave>.cur: texto→estudiante · <clave>.list[].id: texto→estudiante|texto · <clave>.list[].label: texto

### `annMig`

<clave>: number

### `fav`

{id}: boolean

### `last`

{id}.cid: texto→clase|texto · {id}.si: number · {id}.at: texto · {id}.ts: number

### `lsess`

{id}[].cid: texto→clase · {id}[].si: number · {id}[].at: texto · {id}[].ts: number

### `sn`

<clave>.txt: html|texto · <clave>.upd: number

### `bsh`

<clave>.token: texto · <clave>.perm: texto · <clave>.sid: texto→estudiante · <clave>.cid: texto→clase · <clave>.si: number · <clave>.sess: texto · <clave>.at: number

### `snv`

<clave>: boolean

### `breq`



### `stn`



### `tnt`



### `cgn`

<clave>.v: texto · <clave>.c: html · <clave>.u: number

### `ntMigd`

{id}: number

### `snW`

(valor): number

### `snH`

(valor): number

### `nmig`

(valor): boolean

### `nmig2`

(valor): boolean

### `nmig3`

(valor): boolean

### `snAc`

s: boolean · g: boolean · n: boolean

### `nmig4`

(valor): boolean

### `nbm`

[]: texto

### `nbIx`

w: number · o: boolean

### `nbLast`

<clave>.s: number|null · <clave>.u: number

### `nbPc`

<clave>: number

### `auColl`

(valor): boolean

### `nbTbH`

(valor): boolean

### `sorf`

{id}[]: vacío

### `auth`

uid: texto→usuario · role: texto · at: number

