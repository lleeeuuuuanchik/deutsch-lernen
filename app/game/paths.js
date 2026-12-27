// у каждого экрана свой адрес; по этому же списку сервер собирает страницы и отличает настоящий адрес от ошибки 404
export const PATHS={home:"/",games:"/games",sets:"/words",aw:"/awards",set:"/set",edit:"/edit",import:"/import",run:"/play",flash:"/play",cards:"/cards",learn:"/learn",test:"/test",match:"/match",write:"/write",cat:"/catalog",shared:"/shared",login:"/login",signup:"/signup",me:"/profile",priv:"/privacy",dev:"/developer",rules:"/rules",level:"/level",drill:"/practice",start:"/start",forgot:"/forgot",reset:"/reset"};
export const SCREENS=[...new Set(Object.values(PATHS))];
