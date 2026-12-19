import { archiveReplacedDayList } from './dayListArchive.ts'
import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID } from './schema.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import type { Sql } from './sql.ts'

const META_KEY = 'wednesday_list_2026_12_23'
const SERVICE_DATE = '2026-12-23'
const LIST_ID = 'servicio-3'

// Cifras en el tono del miércoles, sin capo: Noche de Paz y Santa la Noche en E,
// First Noel y Joy to the World en C, El Nombre de Jesús e Is He Worthy en D.
const CHARTS: { id: string; sourceText: string }[] = [
  { id: "charts/Noche de Paz - Tradicional", sourceText: "{title: Noche de Paz}\n{artist: Tradicional}\n{composer: Franz Xaver Gruber, Joseph Mohr}\n{key: E}\n{source: Santa La Noche - number_chart.pdf | Godsversion}\n{bpm: 63}\n\n{comment: Medley Godsversion con Santa la Noche. Números del PDF en E. 3/b6 = G#/C.}\n\n{start_of_intro}\n[E]\n{end_of_intro}\n\n{start_of_verse: Verso 1}\n[E]        [G#m]  [E]        [G#m]\nNoche de paz, noche de amor\n[B]             [C#m]    [E]\nTodo duerme en derredor\n[A]                        [E/G#]\nEntre los astros que esparcen su luz\n[A]                       [E/G#]\nBella anunciando al niño Jesús\n[B]         [G#/C]      [C#m]  [F#]\nBrilla la estrella de paz\n[E]           [B]        [E]\nBrilla la estrella de paz\n{end_of_verse}\n\n{start_of_verse: Verso 2}\n[E]        [G#m]  [E]        [G#m]\nNoche de paz, noche de amor\n[B]             [C#m]      [E]\nOye humilde el fiel pastor\n[A]                        [E/G#]\nCoros celestes que anuncian salud\n[A]                        [E/G#]\nGracias y glorias en gran plenitud\n[B]          [G#/C]     [C#m]  [F#]\nPor nuestro buen Redentor\n[E]           [B]         [E]\nPor nuestro buen Redentor\n{end_of_verse}\n\n{start_of_solo: Instrumental}\n[E]  [G#m]  [E]  [G#m]\n[B]  [C#m]  [E]\n[A]  [E/G#]  [A]  [E/G#]\n[B]  [G#/C]  [C#m]  [F#]\n[E]  [B]  [E]\n{end_of_solo}\n\n{start_of_interlude}\n[C#m]  [B/D#]  [E]  [G#m]  [A]\n[C#m]  [B/D#]  [E]  [G#m]  [F#m]\n{end_of_interlude}\n\n{start_of_chorus}\n[C#m]  [G#m]\nHoy adorad\n     [F#m]      [C#m]\nA Cristo reverentes\n  [E]  [B]  [C#m]  [A]\nOh Noche Divina\n  [E/G#]     [B]\nNació el Salvador\n[E]\n{end_of_chorus}" },
  { id: "charts/Santa la Noche - Tradicional", sourceText: "{title: Santa la Noche}\n{artist: Tradicional}\n{composer: Adolphe Adam, Placide Cappeau}\n{key: E}\n{source: Santa La Noche - number_chart.pdf | Godsversion}\n{bpm: 63}\n\n{comment: Medley Godsversion, después de Noche de Paz. Números del PDF en E.}\n\n{start_of_interlude}\n[C#m]  [B/D#]  [E]  [G#m]  [A]\n[C#m]  [B/D#]  [E]  [G#m]  [F#m]\n{end_of_interlude}\n\n{start_of_verse}\n[E]       [G#m]\nSanta la noche\n    [A]           [C#m]\nHermosas las estrellas\n        [E]\nLa noche cuando\n    [B]        [E]\nNació el Señor\n[E]        [G#m]\nEl mundo envuelto\n    [A]           [C#m]\nEstuvo en sus querellas\n          [G#m]\nHasta que Dios\n             [C#m]\nNos envió al Salvador\n{end_of_verse}\n\n{start_of_prechorus}\n  [B]           [A]             [E]\nUna esperanza todo el mundo siente\n   [B]               [A]             [E]\nLa luz de un nuevo día al fin brilló\n{end_of_prechorus}\n\n{start_of_chorus: Coro 2}\n[C#m]        [G#m]\nCristo, el Señor\n      [F#m]         [C#m]  [B/D#]\nLa honra a Él por siempre\n  [E]     [B]  [C#m]  [A]\nPoder y Gloria\n        [E]\nPor siempre proclamad\n{end_of_chorus}\n\n{start_of_interlude}\n[C#m]  [B/D#]  [E]  [G#m]  [A]\n[C#m]  [B/D#]  [E]  [G#m]  [F#m]\n{end_of_interlude}\n\n{start_of_tag: Refrain}\n[C#m]  [B/E]  [F#m]  [A]\n[C#m]  [B]  [F#m]  [A]\n{end_of_tag}\n\n{start_of_chorus: Postcoro}\n               [C#m]  [B/E]  [F#m]  [A]\nTu nombre Santo es\n               [C#m]  [B]  [F#m]  [A]\nTu nombre Santo es\n               [C#m]  [B/E]  [F#m]  [A]\nTu nombre Santo es\n               [C#m]  [B]  [F#m]  [A]\nTu nombre Santo es\n{end_of_chorus}\n\n{start_of_tag: Refrain}\n                  [A]  [B]\nTu nombre Santo es\n                  [A]  [B]\nTu nombre Santo es\n                 [A/C#]  [B/D#]\nTu nombre Santo es\n                 [A]  [F#m]\nTu nombre Santo es\n{end_of_tag}\n\n{start_of_chorus: Coro 2}\n[C#m]        [G#m]\nCristo, el Señor\n      [F#m]         [C#m]  [B/D#]\nLa honra a Él por siempre\n  [E]     [B]  [C#m]  [A]\nPoder y Gloria\n        [E]   [B]    [E]\nPor siempre proclamad\n{end_of_chorus}\n\n{start_of_tag: Vamp}\n     [B]  [B/A]\nPoder y\n  [C#m]  [Am]\nGloria, poder\n  [E]    [B]      [E]\nSiempre proclamad\n{end_of_tag}" },
  { id: "charts/The First Noel - Tradicional", sourceText: "{title: The First Noel}\n{artist: Tradicional}\n{key: C}\n{source: https://es.ultimate-guitar.com/tab/misc-christmas/the-first-noel-chords-1446961}\n{source: https://www.youtube.com/watch?v=BjAycyj8aMg | YouTube}\n\n{comment: Cifra de Ultimate Guitar en G, pasada a C.}\n\n{start_of_verse: Verse 1}\n[C] [G]\nThe first Noel\n[F] [C]\nThe angels did say\n[F]\nWas to certain poor\n[C/E] [F] [G] [C]\nShepherds in fields as they lay:\n[C] [G]\nIn fields where they\n[F] [C]\nLay keeping their sheep\n[F] [C/E] [F] [G] [C]\nOn a cold winter's night that was so deep.\n{end_of_verse}\n\n{start_of_chorus}\n[C] [G] [F] [C]\nNoel Noel, Noel Noel\n[F] [C/E] [F] [G] [C]\nBorn is the King of Israel.\n{end_of_chorus}\n\n{start_of_verse: Verse 2}\n[C] [G]\nThey looked up\n[F] [C]\nAnd saw a star\n[F] [C/E] [F] [G] [C]\nShining in the east beyond them far:\n[C] [G]\nAnd to the earth\n[F] [C]\nIt gave great light\n[F] [C/E] [F] [G] [C]\nAnd so it continued both day and night.\n{end_of_verse}\n\n{start_of_chorus}\n[C] [G] [F] [C]\nNoel Noel, Noel Noel\n[F] [C/E] [F] [G] [C]\nBorn is the King of Israel.\n{end_of_chorus}\n\n{start_of_verse: Verse 3}\n[C] [G]\nAnd by the light\n[F] [C]\nOf that same star\n[F] [C/E] [F] [G] [C]\nThree wise men came from the country far;\n[C] [G]\nTo seek for a King\n[F] [C]\nWas their intent,\n[F] [C/E] [F] [G] [C]\nAnd to follow the star wherever it went.\n{end_of_verse}\n\n{start_of_chorus}\n[C] [G] [F] [C]\nNoel Noel, Noel Noel\n[F] [C/E] [F] [G] [C]\nBorn is the King of Israel.\n{end_of_chorus}\n\n{start_of_verse: Verse 4}\n[C] [G]\nThis star drew nigh\n[F] [C]\nTo the north-west;\n[F] [C/E] [F] [G] [C]\nO'er Bethlehem it took its rest,\n[C] [G]\nAnd there it did\n[F] [C]\nBoth stop and stay,\n[F] [C/E] [F] [G] [C]\nRight over the place where Jesus lay.\n{end_of_verse}\n\n{start_of_chorus}\n[C] [G] [F] [C]\nNoel Noel, Noel Noel\n[F] [C/E] [F] [G] [C]\nBorn is the King of Israel.\n{end_of_chorus}\n\n{start_of_verse: Verse 5}\n[C] [G]\nThen entered in\n[F] [C]\nThose wise men three,\n[F] [C/E] [F] [G] [C]\nFell reverently upon their knee,\n[C] [G]\nAnd offered there\n[F] [C]\nIn his presence\n[F] [C/E] [F] [G] [C]\nTheir gold and myrrh and frankincense.\n{end_of_verse}\n\n{start_of_chorus}\n[C] [G] [F] [C]\nNoel Noel, Noel Noel\n[F] [C/E] [F] [G] [C]\nBorn is the King of Israel.\n{end_of_chorus}\n\n{start_of_verse: Verse 6}\n[C] [G]\nThen let us all\n[F] [C]\nWith one accord\n[F] [C/E] [F] [G] [C]\nSing praises to our heavenly Lord,\n[C] [G]\nThat hath made heav'n\n[F] [C]\nAnd earth of nought,\n[F] [C/E] [F] [G] [C]\nAnd with his blood mankind has bought.\n{end_of_verse}\n\n{start_of_chorus}\n[C] [G] [F] [C]\nNoel Noel, Noel Noel\n[F] [C/E] [F] [G] [C]\nBorn is the King of Israel.\n[C] [G] [F] [C]\nNoel Noel, Noel Noel\n[F] [C/E] [F] [G] [C]\nBorn is the King of Israel.\n{end_of_chorus}" },
  { id: "charts/Joy to the World - Tradicional", sourceText: "{title: Joy to the World}\n{artist: Tradicional}\n{composer: George Frideric Handel, Isaac Watts, Lowell Mason}\n{key: C}\n{source: https://es.ultimate-guitar.com/tab/misc-christmas/joy-to-the-world-chords-277200}\n{source: https://www.youtube.com/watch?v=BjAycyj8aMg | YouTube}\n\n{comment: Cifra de Ultimate Guitar en G, pasada a C.}\n\n{start_of_verse: Verse 1}\n[C] [G] [C]\nJoy to the world, the Lord is come!\n[F] [G] [C]\nLet earth receive her King;\n[C]\nLet every heart prepare Him room,\nAnd Heaven and nature sing,\n[G]\nAnd Heaven and nature sing,\n[C] [F] [C] [G] [C]\nAnd Heaven, and Heaven, and nature sing.\n{end_of_verse}\n\n{start_of_verse: Verse 2}\n[C] [G] [C]\nJoy to the earth, the Savior reigns!\n[F] [G] [C]\nLet men their songs employ;\n[C]\nWhile fields and floods, rocks, hills and plains\nRepeat the sounding joy,\n[G]\nRepeat the sounding joy,\n[C] [F] [C] [G] [C]\nRepeat, repeat, the sounding joy.\n{end_of_verse}\n\n{start_of_verse: Verse 3}\n[C] [G] [C]\nNo more let sins and sorrows grow,\n[F] [G] [C]\nNor thorns infest the ground\n[C]\nHe comes to make His blessings flow\nFar as the curse is found,\n[G]\nFar as the curse is found,\n[C] [F] [C] [G] [C]\nFar as, far as the curse is found\n{end_of_verse}\n\n{start_of_verse: Verse 4}\n[C] [G] [C]\nHe rules the world with truth and grace,\n[F] [G] [C]\nAnd makes the nations prove\n[C]\nThe glories of His righteousness,\nAnd wonders of His love,\n[G]\nAnd wonders of His love,\n[C] [F] [C] [G] [C]\nAnd wonders, wonders, of His love.\n{end_of_verse}" },
  { id: "charts/El Nombre de Jesús - Elevation Worship", sourceText: "{title: El Nombre de Jesús}\n{artist: Elevation Worship}\n{composer: Steven Furtick, Tiffany Hudson, Davide Mutendji, Mitch Wong}\n{key: D}\n{bpm: 64}\n{source: https://www.cifraclub.com/elevation-worship/el-nombre-de-jesus/}\n{source: https://www.youtube.com/watch?v=Su2LSzHgb9s | YouTube}\n\n{comment: Jesus Be The Name en español. Cifra Club en Db, formas de C con capo 1, pasada a D.}\n\n{start_of_intro}\n[D]  [A/C#]  [G]\n[D]  [A/C#]  [G]\n{end_of_intro}\n\n{start_of_verse: Primera Parte}\n[D]      [A/C#]  [G9]  [D]\nTu nombre, podría yo cantar\n[A/C#]  [G9]  [Bm9]\nToda mi vida, sin cesar\n[A]  [G9]\nEl nombre de Jesús, yo levantaré\n[Bm9]  [A]  [G9]\nCada vez que clamo, más dulce es\n{end_of_verse}\n\n{start_of_chorus}\n[Em7]\nSolo el nombre de Jesús\n[G9]\nSolo el nombre de Jesús\n[D]\nSolo el nombre de Jesús\n[A]\nMe hace cantar santo\n[Em7]\nNadie como Jesús\n[G9]\nNadie como Jesús\n[D]\nNadie como Jesús\n[A]\nSolo Tú eres digno\n{end_of_chorus}\n\n{start_of_verse: Segunda Parte}\n[D]  [A/C#]  [Em7]  [G]  [D]\nTú has sido mi amigo fiel\n[A/C#]  [Em7]  [G]  [Bm9]\nY tu bondad, no olvidaré\n[A]  [G9]\nEl nombre de Jesús, yo levantaré\n[Bm9]  [A]  [G9]\nCada vez que clamo, más dulce es\n{end_of_verse}\n\n{start_of_chorus}\n[Em7]\nSolo el nombre de Jesús\n[G9]\nSolo el nombre de Jesús\n[D]\nSolo el nombre de Jesús\n[G/B]  [A]\nMe hace cantar santo\n[Em7]\nNadie como Jesús\n[G9]\nNadie como Jesús\n[D]\nNadie como Jesús\n[G/B]  [A]\nSolo Tú eres digno\n{end_of_chorus}\n\n{start_of_chorus}\n[Em7]\nSolo el nombre de Jesús\n[G9]\nSolo el nombre de Jesús\n[D]\nSolo el nombre de Jesús\n[G/B]  [A]\nMe hace cantar santo\n[Em7]\nNadie como Jesús\n[G9]\nNadie como Jesús\n[D]\nNadie como Jesús\n[G/B]  [A]\nSolo Tú eres digno\n{end_of_chorus}\n\n{start_of_interlude}\n[Em7]  [G]  [Bm7]  [A9]\n[Em7]  [G]  [Bm7]  [A9]\n{end_of_interlude}\n\n{start_of_bridge: Tercera Parte}\n[Em7]\nTu nombre es como la luz del Sol\n[G]\nQue a la oscuridad venció\n[Bm7]\nLa vida y la resurrección\n[A9]\nJesús\n[Em7]\nTu nombre es salvación y sanidad\n[G]\nToda tormenta callará\n[Bm7]\nNunca has fallado y no lo harás\n[A9]\nJesús\n[Em7]\nEl pan partido por la humanidad\n[G]\nHerido por nuestra maldad\n[Bm7]\nQuien fue, quien es, y quien vendrá\n[A9]\nJesús\n[Em7]\nÉl es el Rey de reyes y Señor\n[G]\nQue a la muerte derrotó\n[Bm7]\nSu nombre es el vencedor\n[A9]\nJesús\n{end_of_bridge}\n\n{start_of_chorus: Coro 2}\n[Em7]\nSolo a Jesús\n[G]\nSolo a Jesús\n[D]\nSolo a Jesús\n[G/B]  [A]\nLe damos la gloria\n[Em7]\nSolo a Jesús\n[G]\nSolo a Jesús\n[D]\nSolo a Jesús\n[G/B]  [A]\nLe damos la gloria\n[Em7]\nSolo a Jesús\n[G]\nSolo a Jesús\n[D]\nSolo a Jesús\n[G/B]  [A]\nLe damos la gloria\n[Em7]\nSolo a Jesús\n[G]\nSolo a Jesús\n[D]\nSolo a Jesús\n[G/B]  [A]\nLe damos la gloria\n[Em7]\nSolo a Jesús\n[D]\nSolo a Jesús\n[A]\nLe damos la gloria\n{end_of_chorus}\n\n{start_of_bridge}\n[Em7]  [G]  [Bm7]\n[A]\nJesús\n[Em7]  [G]  [Bm7]\n[A]\nJesús\n{end_of_bridge}\n\n{start_of_chorus: Coro 2}\n[Em7]\nSolo a Jesús\n[G]\nSolo a Jesús\n[D]\nSolo a Jesús\n[G/B]  [A]\nLe damos la gloria\n{end_of_chorus}\n\n{start_of_bridge}\n[Em7]  [G]  [D]  [G/B]\n[A]\nJesús\n[Em7]  [G]  [D]  [G/B]\n[A]\nJesús\n{end_of_bridge}\n\n{start_of_interlude}\n[Em7]  [G]  [D]  [A]\n{end_of_interlude}\n\n{start_of_chorus: Coro Final}\n[Em7]\nSolo a Jesús\n[D]\nSolo a Jesús\n[A]\nLe damos la gloria\n[Em7]\nSolo a Jesús\n[D]\nSolo a Jesús\n[A]\nLe damos la gloria\n[Em7]\nSolo a Jesús\n[D]\nSolo a Jesús\n[A]\nLe damos la gloria\n[Em7]\nEn tu nombre, hay sanidad\n[G]\nEn tu nombre, hay sanidad\n[D]\nEn tu nombre, hay sanidad\n[A]\nMe hace cantar santo\n[Em7]\nEn tu nombre, hay libertad\n[G]\nEn tu nombre, hay libertad\n[D]\nEn tu nombre, hay libertad\n[A]\nMe hace cantar santo\n[Em7]\nEn tu nombre, hay salvación\n[G]\nEn tu nombre, hay salvación\n[D]\nEn tu nombre, hay salvación\n[A]\nMe hace cantar santo\n[Em7]\nSolo a ti, Jesús\n[A]  [G9]\nTe damos la gloria\n{end_of_chorus}" },
  { id: "charts/Is He Worthy - Chris Tomlin", sourceText: "{title: Is He Worthy}\n{artist: Chris Tomlin}\n{composer: Andrew Peterson, Ben Shive}\n{key: D}\n{bpm: 73}\n{source: https://www.guitaretab.com/c/chris-tomlin/392146.html}\n{source: https://www.youtube.com/watch?v=am6LsuAqec8 | YouTube}\n\n{comment: Cifra original en E, pasada a D.}\n\n{start_of_intro}\n[D]  [Dsus4]  [D]\n[D]  [Dsus4]  [D]\n{end_of_intro}\n\n{start_of_verse: Verse 1}\n[D]\nDo you feel the world is broken? (We do)\n[Bm]\nDo you feel the shadows deepen? (We do)\n[G]\nBut do you know that all the dark won't stop\n[D]\nThe light from getting through? (We do)\n[F#m]  [G]  [D]\nDo you wish that you could see it all made new? (We do)\n{end_of_verse}\n\n{start_of_verse: Verse 2}\n[D]\nIs all creation groaning? (It is)\n[Bm]\nIs a new creation coming? (It is)\n[G]\nIs the glory of the Lord to be\n[D]\nThe light within our midst? (It is)\n[F#m]  [G]  [D]\nIs it good that we remind ourselves of this? (It is)\n{end_of_verse}\n\n{start_of_chorus}\n[G]  [A]\nIs anyone worthy? Is anyone whole?\n[Bm]  [A]  [G]\nIs anyone able to break the seal and open the scroll?\n[G]  [A]\nThe Lion of Judah who conquered the grave\n[Bm]  [A]  [G]\nHe is David's root and the Lamb who died to ransom the slave\n[Bm]  [A]  [D/F#]  [G]\nIs He worthy? Is He worthy\n[Bm]  [A]  [D/F#]  [G]\nOf all blessing and honor and glory?\n[Bm]  [A]  [G]\nIs He worthy of this?\n[D]  [Bm]  [G]\nHe is\n{end_of_chorus}\n\n{start_of_verse: Verse 3}\n[D]\nDoes the Father truly love us? (He does)\n[Bm]\nDoes the Spirit move among us? (He does)\n[G]  [D]\nAnd does Jesus, our Messiah hold forever those He loves? (He does)\n[F#m]  [G]  [D]\nDoes our God intend to dwell again with us? (He does)\n{end_of_verse}\n\n{start_of_chorus: Chorus 2}\n[G]  [A]\nIs anyone worthy? Is anyone whole?\n[Bm]  [A]  [G]\nIs anyone able to break the seal and open the scroll?\n[G]  [A]\nThe Lion of Judah who conquered the grave\n[Bm]  [A]  [G]\nHe is David's root and the Lamb who died to ransom the slave\n[G/B]  [A/C#]\nFrom every people and tribe, every nation and tongue\n[D]  [D/F#]\nHe has made us a kingdom and priests to God\n[G]\nTo reign with the Son\n[Bm]  [A]  [D/F#]  [G]\nIs He worthy? Is He worthy?\n[Bm]  [A]  [D/F#]  [G]\nOf all blessing and honor and glory\n[Bm]  [A]  [D/F#]  [G]\nIs He worthy? Is He worthy?\n[Bm]  [A]  [G]\nIs He worthy of this?\n{end_of_chorus}\n\n{start_of_tag}\n[D]  [Bm]\nHe is! He is!\n[G]  [A]\nIs He worthy? Is He worthy?\n[D]  [Bm]\nHe is! He is!\n[G]  [A]\nHe is worthy! He is worthy!\n[G]  [A]  [D]\nHe is!\n{end_of_tag}" },
]

const LIST: { id: string; semitones: number }[] = [
  { id: "charts/Noche de Paz - Tradicional", semitones: 0 },
  { id: "charts/Santa la Noche - Tradicional", semitones: 0 },
  { id: "charts/The First Noel - Tradicional", semitones: 0 },
  { id: "charts/Joy to the World - Tradicional", semitones: 0 },
  { id: "charts/El Nombre de Jesús - Elevation Worship", semitones: 0 },
  { id: "charts/Is He Worthy - Chris Tomlin", semitones: 0 },
]

async function upsertCatalogSong(sql: Sql, song: { id: string; sourceText: string }): Promise<void> {
  const meta = chartMeta(song.sourceText, song.id)
  const now = new Date().toISOString()
  const existing = await sql.get<{ id: string; catalog_source: string }>(
    `SELECT id, catalog_source FROM songs WHERE id = ?`,
    [song.id],
  )
  if (existing?.catalog_source === song.sourceText) return
  if (!existing) {
    await sql.run(
      `INSERT INTO songs (
        id, title, artist, composer, key_name, source, lyrics_text, origin, catalog_id,
        owner_id, creator_id, shared, hidden, catalog_source, bpm, duration_ms, audio_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'catalog', NULL, ?, ?, 0, 0, ?, ?, ?, '', ?, ?)`,
      [
        song.id, meta.title, meta.artist, meta.composer, meta.key, meta.source, meta.lyrics,
        OWNER_ID, OWNER_ID, song.sourceText, meta.bpm, meta.durationMs, now, now,
      ],
    )
  } else {
    await sql.run(
      `UPDATE songs SET title = ?, artist = ?, composer = ?, key_name = ?, source = ?, lyrics_text = ?,
        catalog_source = ?, bpm = ?, duration_ms = ?, updated_at = ?, revision = revision + 1
       WHERE id = ? AND origin = 'catalog'`,
      [
        meta.title, meta.artist, meta.composer, meta.key, meta.source, meta.lyrics,
        song.sourceText, meta.bpm, meta.durationMs, now, song.id,
      ],
    )
  }
  for (const instrument of INSTRUMENTS) {
    await sql.run(
      `INSERT INTO instrument_parts (song_id, instrument, source_text, revision) VALUES (?, ?, ?, 1)
       ON CONFLICT(song_id, instrument) DO UPDATE SET source_text = excluded.source_text, revision = instrument_parts.revision + 1`,
      [song.id, instrument, song.sourceText],
    )
  }
}

export async function applyWednesdayList20261223(sql: Sql): Promise<void> {
  for (const song of CHARTS) {
    await upsertCatalogSong(sql, song)
  }
  // The first deploy stored First Noel and Joy to the World in G with −7.
  // Those charts are now in C, so the list transpose has to go back to 0.
  await sql.run(
    `UPDATE setlist_items SET semitones = 0
     WHERE setlist_id = ? AND song_id IN (?, ?) AND semitones = -7`,
    [LIST_ID, 'charts/The First Noel - Tradicional', 'charts/Joy to the World - Tradicional'],
  )
  const done = await sql.get<{ value: string }>(`SELECT value FROM app_meta WHERE key = ?`, [META_KEY])
  if (done) return
  await archiveReplacedDayList(sql, { listId: LIST_ID, weekday: 3 })
  await sql.run(`DELETE FROM setlist_items WHERE setlist_id = ?`, [LIST_ID])
  for (let position = 0; position < LIST.length; position += 1) {
    const item = LIST[position]!
    await sql.run(
      `INSERT INTO setlist_items (setlist_id, position, song_id, semitones) VALUES (?, ?, ?, ?)`,
      [LIST_ID, position, item.id, item.semitones],
    )
  }
  await sql.run(`UPDATE setlists SET service_date = ?, name = ? WHERE id = ?`, [
    SERVICE_DATE,
    serviceListTitle(3, SERVICE_DATE),
    LIST_ID,
  ])
  await sql.run(`INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, '1')`, [META_KEY])
}
