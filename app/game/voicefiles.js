import phonWasm from "@diffusionstudio/piper-wasm/build/piper_phonemize.wasm?url";
import phonData from "@diffusionstudio/piper-wasm/build/piper_phonemize.data?url";
import ortWasm from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import {MODEL} from "./clips.js";
// всё, без чего голос не заговорит: настройки, модель, движок произношения со словарём и среда запуска
export const FILES=[MODEL+".json",MODEL,phonWasm,phonData,ortWasm];
