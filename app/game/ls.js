// Хранилище браузера бывает запрещено (жёсткий приватный режим) или переполнено: сайт от этого падать не должен
export const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}},
  off:(()=>{try{localStorage.getItem("x");return false}catch(e){return true}})()};
