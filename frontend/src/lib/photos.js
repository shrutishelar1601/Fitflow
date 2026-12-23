// Progress photos. Pictures are too big for localStorage, so they go in
// IndexedDB, the browser's built-in database. They never leave this device.

const DB = 'fitflow-photos'
const STORE = 'photos'

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function run(mode, fn) {
  return open().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode)
        const result = fn(tx.objectStore(STORE))
        tx.oncomplete = () => { db.close(); resolve(result?.result) }
        tx.onerror = () => { db.close(); reject(tx.error) }
      }),
  )
}

// Shrink to at most 900 px on the long side, JPEG ~80%. Keeps each photo
// around 100–200 KB.
export async function compressPhoto(file, maxSide = 900) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8))
}

export const savePhoto = (photo) => run('readwrite', (s) => s.put(photo))
export const deletePhoto = (id) => run('readwrite', (s) => s.delete(id))
export const allPhotos = () => run('readonly', (s) => s.getAll()).then((xs) => (xs ?? []).sort((a, b) => b.date.localeCompare(a.date)))
export const clearPhotos = () => run('readwrite', (s) => s.clear())
