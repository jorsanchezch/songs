import { archiveReplacedDayList } from './dayListArchive.ts'
import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID } from './schema.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import type { Sql } from './sql.ts'

const META_KEY = 'sunday_list_2026_12_06'
const SERVICE_DATE = '2026-12-06'
const LIST_ID = 'servicio-0'

// Tono de cada cifra, sin transporte de servicio. La letra queda bajo los acordes.
const SONGS: { id: string; sourceText: string; semitones: number }[] = [
  { id: "charts/Cantaré de tu amor por siempre - Delirious", semitones: 0, sourceText: "{title: Cantaré de tu amor por siempre}\n{artist: Delirious?}\n{key: D}\n{source: https://m.e-chords.com/ukulele/fieles-voces/cantare-de-tu-amor}\n{source: https://www.youtube.com/watch?v=Pr7ZB6MxD48 | YouTube}\n\n{comment: Versión en español de I Could Sing of Your Love Forever (álbum Libertad), tono D de Fieles Voces. El verso y el coro se repiten antes del puente.}\n\n{start_of_intro}\n[D]   [Em7]   [Bm7]   [A4] [A]\n{end_of_intro}\n\n{start_of_verse}\n[D]                         [Em7]\nSobre los montes y el mar,  tu río corre sin cesar\n[Bm7]                    [A]\nY yo abriré mi corazón y dejaré que fluya en mí\n[D]                        [Em7]\nFeliz estoy en la verdad y cada día cantaré\n[Bm7]               [A]\nPor siempre alabaré tu amor y tu bondad\n{end_of_verse}\n\n{start_of_chorus}\n[D]                [Em7]\nCantaré de tu amor por siempre\n[G]     [A4]       [A]\nCantaré de tu amor por siempre\n[D]                [Em7]\nCantaré de tu amor por siempre\n[G]     [A4]       [A]\nCantaré de tu amor por siempre\n{end_of_chorus}\n\n{start_of_bridge}\n[Em7]    [Bm7] [G]\nQuisiera gritarlo\n[A4]       [A]\nEs locura, yo lo sé\n[Em7]                   [Bm7]\nMás cuando el mundo vea la luz\n[G]              [A4]         [A]\nCantará tal cual como hacemos hoy\n[D]        [Em7]\nCantaré de tu amor\n[G]        [A]\nCantaré de tu amor\n[D]                [Em7]\nCantaré de tu amor por siempre\n{end_of_bridge}\n\n{start_of_outro}\n[G]     [A4]  [A]\nCantaré de tu amor\n[D] [Em7]\n[G]     [A4]       [A]\nCantaré de tu amor por siempre\n[D]                [Em7]\nCantaré de tu amor por siempre\n[G]     [A4]  [A]\nCantaré de tu amor\n[D]                         [Em7]\n(Sobre los montes y el mar, tu río corre sin cesar)\n[G]     [A4]       [A]\nCantaré de tu amor por siempre\n[D]                         [Em7]\n(Sobre los montes y el mar, tu río corre sin cesar)\n[G]     [A4]  [A]\nCantaré de tu amor\n[D] [Em7]\n[Bm7]       [A]\nY yo abriré mi corazón\n       [G]      [D]\nFluye, oh Dios, en mí\n{end_of_outro}\n" },
  { id: "charts/Te amo Dios - Jorge Morel", semitones: 0, sourceText: "{title: Te amo Dios}\n{artist: Jorge Morel}\n{key: A}\n{source: https://acordes.lacuerda.net/jorge_morel/te_amo_dios.shtml}\n{source: https://www.youtube.com/watch?v=4LoroLyRPcc | YouTube}\n\n{comment: Álbum Vivir por Fe (2010). Cifra en A, con la letra bajo cada acorde.}\n\n{start_of_intro}\n[A]   [D]   [F#m]   [E]\n[A]   [D]   [F#m]   [E]\n{end_of_intro}\n\n{start_of_verse}\n        [A]                                 [E]\nNada podrá hacerme volver la mirada hacia atrás\n           [D]\nNadie me hará regresar por las sendas del mal\n               [A]\nnadie podrá lograrlo\n         [A]                         [E]\nnada ni nadie podrá arrebatarme tu amor\n         [D]\ntoda la gracia que derramaste en mi corazón\n                [A]\nvenció en el pecado\n{end_of_verse}\n\n{start_of_pre-chorus}\n          [A]\nporque mi alma está atada a tu alma\n           [E]\nmi nombre grabado está en tus manos\n          [D]                      [A]\nmi vida entera te pertenece eternamente\n         [E]\nte pertenece\n            [A]\nmis ojos están fijos en tu rostro,\n           [E]\nmis pies caminan recto a tu trono\n        [D]\nmi corazón mi alma y mi mente\n               [A]                    [E]\nviven solo por ti viven solo por tii-ii\n{end_of_pre-chorus}\n\n{start_of_chorus}\n[A]                  [E]          [D]  [E]       [A]\n  te amo yo te amo-o-o te alabo a ti levanto mi voz\n                     [E]    [D]   [E]         [A]\n  te amo yo te amo-o-o enamorado estoy de ti Dios\n                     [E]          [D]  [E]       [A]\n  te amo yo te amo-o-o te alabo a ti levanto mi voz\n                     [E]    [D]   [E]         [A]\n  te amo yo te amo-o-o enamorado estoy de ti Dios\n                          [E]          [D]    [E]    [A]\n  te amo y siempre te amaré mi vida es tuya y tuyo seré\n{end_of_chorus}\n\n{start_of_pre-chorus}\n          [A]\nporque mi alma está atada a tu alma\n           [E]\nmi nombre grabado está en tus manos\n          [D]                      [A]\nmi vida entera te pertenece eternamente\n         [E]\nte pertenece\n            [A]\nmis ojos están fijos en tu rostro,\n           [E]\nmis pies caminan recto a tu trono\n        [D]\nmi corazón mi alma y mi mente\n               [A]                   [E]\nviven solo por ti viven solo por tii-ii\n{end_of_pre-chorus}\n\n{start_of_chorus}\n[A]                  [E]          [D]  [E]       [A]\n  te amo yo te amo-o-o te alabo a ti levanto mi voz\n                     [E]    [D]   [E]         [A]\n  te amo yo te amo-o-o enamorado estoy de ti Dios\n                     [E]          [D]  [E]       [A]\n  te amo yo te amo-o-o te alabo a ti levanto mi voz\n                     [E]    [D]   [E]         [A]\n  te amo yo te amo-o-o enamorado estoy de ti Dios\n                          [E]          [D]    [E]    [A]\n  te amo y siempre te amaré mi vida es tuya y tuyo seré\n{end_of_chorus}\n" },
  { id: "charts/Yo me rindo a Él - Jesús Adrián Romero", semitones: 0, sourceText: "{title: Yo me rindo a Él}\n{artist: Jesús Adrián Romero}\n{key: E}\n{source: https://acordes.lacuerda.net/jesus_adrian_romero/yo_me_rindo_a_el}\n{source: https://www.youtube.com/watch?v=CBWUkGqECf4 | YouTube}\n\n{comment: Álbum Unidos por la Cruz (1997). Cifra en E de LaCuerda. La misma página trae otra versión en C.}\n\n{start_of_intro}\n[E9]   [Am/E]   [E9]   [Am/E]\n{end_of_intro}\n\n{start_of_verse}\n{comment: el acorde Baug1 equivale a las notas C,D#,F#}\n[E9]           [B7]    [Baug1]\nTodo a Cristo, yo me entrego\n[C#m]  [A]    [B]    [E]  [Am/E]  [E9]\ncon el fin de serle fiel,         para siempre\n[B7]     [Baug1] [C#m] [A]  [B]    [E]   [Am/E]\nquiero amarle y agra--darle solo a El.\n{end_of_verse}\n\n{start_of_chorus}\n[E9]         [F#m7] [B7]           [E] [Am/E]\nYo me rindo a El,   yo me rindo a El,\n[E]    [A/F#]  [E/G#]   [A]   [B9]         [E]\ntodo a Cristo, yo me entrego quiero serle fiel.\n{end_of_chorus}\n" },
  { id: "charts/Traigo mi perfume - Marcos Brunet", semitones: 0, sourceText: "{title: Traigo mi perfume}\n{artist: Marcos Brunet}\n{key: G}\n{source: https://www.guitartabsexplorer.com/brunet-marcos/traigo-mi-perfume-chords}\n{source: https://www.chordlines.com/marcos-brunet/traigo-mi-perfume}\n{source: https://www.youtube.com/watch?v=NJvpeP5eGq4 | YouTube}\n\n{comment: Álbum Uniendo Cielo y Tierra (2010). Cifra en G, con la letra bajo cada acorde.}\n\n{start_of_verse}\n[G]            [Am]\nTraigo mi perfume\n[C]                 [G]\nHoy te quiero a ungir\n[G]             [Am]\nDerramo mi corazón\n[C]          [G] [D]\nDelante de ti Jesús\n{end_of_verse}\n\n{start_of_pre-chorus}\n[Am]               [C]\nBeso tus pies delante de todos\n[G]             [D/F#]     [Em]\nNo importa lo que pensaran de mi\n[Am]               [C]\nBeso tus pies delante de todos\n[G]         [D/F#][Em][D]\nSolo quiero verte sonreir\n[Am]  [G/B]        [D]\nJesús nadie me amo así\n{end_of_pre-chorus}\n\n{start_of_chorus}\n[D/F#]                       [Em]\nYo se, que tu no tienes favoritos\n[Am]    [G/B]       [D/F#]\nMi corazón clama quiero ser intimo\n[D/F#]                       [Em]\nYo se, no hay nada entre nosotros\n[Am]   [G/B]   [D]\nMi corazón te canta Jesús\n{end_of_chorus}\n\n{start_of_solo}\n[D/F#]   [Em]   [Am]   [D/F#]\n{end_of_solo}\n" },
  { id: "charts/Hermoso Dios - Lucas Conslie", semitones: 0, sourceText: "{title: Hermoso Dios}\n{artist: Lucas Conslie}\n{key: D}\n{source: https://acordes.lacuerda.net/lucas_conslie/hermoso}\n{source: https://chords.lacuerda.net/lucas_conslie/hermoso.shtml}\n{source: https://www.youtube.com/watch?v=MXQ81VmTUPE | YouTube}\n{source: https://www.youtube.com/watch?v=kXqb12zdoK8 | YouTube (Redención Music, en vivo)}\n\n{comment: Hermoso (Most Beautiful) en español, tono D. Empieza \"Padre amado, fiel amigo\".}\n\n{start_of_verse}\n[D]\nPadre amado,\n[D]\nFiel amigo,\n[G]\nHermoso\n[Em] [G]\nHermoso\n{end_of_verse}\n\n{start_of_verse}\n[D]\nUna cosa quiero,\n[D]\nY eso buscaré,\n[Em7] [Bm7]    [G]\nSolo ha  bi  tar\n[D]         [G]\nAquí por siempre.\n{end_of_verse}\n\n{start_of_verse}\n[D]\nQuiero estar rendido,\n[D]\nPostrado a tus pies,\n[Em7] [Bm7]    [G]\nSolo ha  bi  tar\n[D]         [G]\nAquí por siempre.\n{end_of_verse}\n\n{start_of_chorus}\n[Em7]    [D]\nNo hay palabras,\n[Bm7]    [A]\nQue puedan expresar,\n[D/F#]    [G]\nNuestro amor por Ti.\n[Bm7] [A/C#]\nOh oh oh\n[G]\nEnamorado estoy\n[D/F#]      [A]\nHermoso Hermoso\n[G]\nMis ojos fijo en Ti\n[D/F#]      [A]\nHermoso Hermoso\n{end_of_chorus}\n\n{start_of_bridge}\n[D/F#]    [A]     [G]\nCuando te miro a Ti,\n[D/F#]\nTodo lo cambias,\n[Bm7]\nTú me cautivas,\n[A]\nNunca seré igual.\n{end_of_bridge}\n" },
  { id: "charts/Lindo lindo eres tú - Marcos Brunet", semitones: 0, sourceText: "{title: Lindo lindo eres tú}\n{artist: Marcos Brunet}\n{composer: Juliano Son}\n{key: Am}\n{source: https://www.cifraclub.com/marcos-brunet/lindo-lindo-eres-tu/}\n{source: https://www.youtube.com/watch?v=ciV4KR9AbjQ | YouTube}\n{bpm: 130}\n{duration_ms: 533000}\n\n{start_of_intro}\n[Am7]   [F9]   [C]   [G]\n{end_of_intro}\n\n{start_of_chorus}\n{comment: En el servicio empieza desde el coro.}\n   [Am7]                    [F9]\nLindo, lindo, eres tu\n                  [C]       [G]\nGloria, gloria yo te doy, Jesús, Jesús\n     [Am7]                [F9]\nMe llevas delante del trono\n              [C]\nMuestra tu belleza\n               [Em7]\nQuiero ver tu rostro\n{comment: Repeat block above (////)}\n{end_of_chorus}\n\n{start_of_bridge}\n            [Am7]  [F9]\nQueremos conocerte mas\n                   [C]\nQueremos conocerte mas\n                   [Em]\nQueremos conocerte mas\n{comment: Repeat block above (//)}\n{end_of_bridge}\n\n{start_of_chorus}\n     [Am7]                [F9]\nMe llevas delante del trono\n              [C]\nMuestra tu belleza\n               [Em7]\nQuiero ver tu rostro\n{comment: Repeat block above (////)}\n{end_of_chorus}\n\n{start_of_bridge}\n            [Am7]  [F9]\nQueremos conocerte mas\n                   [C]\nQueremos conocerte mas\n                   [Em]\nQueremos conocerte mas\n{comment: Repeat block above (//)}\n{end_of_bridge}\n\n{start_of_outro}\n[Am7]   [F9]   [C]   [G]\n{end_of_outro}\n" },
  { id: "charts/Agnus Dei - En Espiritu Y En Verdad", semitones: 0, sourceText: "{title: Agnus Dei}\n{artist: En Espiritu Y En Verdad}\n{composer: Michael W. Smith}\n{key: A}\n{source: https://acordes.lacuerda.net/en_espiritu_y_en_verdad/agnus_dei.shtml}\n{source: https://www.youtube.com/watch?v=LxGttpb760U | YouTube}\n{bpm: 129}\n{duration_ms: 437000}\n\n{start_of_verse}\n[A]        [D]\nAleluya, Aleluya\n                           [A]\nNuestro Dios, Poderoso es Rey\n           [D]\nAleluya, Aleluya\n                           [A]\nNuestro Dios, Poderoso es Rey\n    [D]\nAle-lu-u-ya\n{end_of_verse}\n\n{start_of_chorus}\n[D]  [E][A]\nSa - anto, Santo,\n                       [E]\nEres tu Dios Poderoso Rey\n           [D]\nDigno eres Tú, Cordero de Dios\n         [A]\nTú eres Santo\n{end_of_chorus}\n" },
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

export async function applySundayList20261206(sql: Sql): Promise<void> {
  for (const song of SONGS) {
    await upsertCatalogSong(sql, song)
  }
  const done = await sql.get<{ value: string }>(`SELECT value FROM app_meta WHERE key = ?`, [META_KEY])
  if (done) return
  await archiveReplacedDayList(sql, { listId: LIST_ID, weekday: 0 })
  await sql.run(`DELETE FROM setlist_items WHERE setlist_id = ?`, [LIST_ID])
  for (let position = 0; position < SONGS.length; position += 1) {
    const item = SONGS[position]!
    await sql.run(
      `INSERT INTO setlist_items (setlist_id, position, song_id, semitones) VALUES (?, ?, ?, ?)`,
      [LIST_ID, position, item.id, item.semitones],
    )
  }
  await sql.run(`UPDATE setlists SET service_date = ?, name = ? WHERE id = ?`, [
    SERVICE_DATE,
    serviceListTitle(0, SERVICE_DATE),
    LIST_ID,
  ])
  await sql.run(`INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, '1')`, [META_KEY])
}
