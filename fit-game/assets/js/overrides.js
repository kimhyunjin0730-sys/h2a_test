/* 그림 교체 목록 — game/recapture.py 가 실제로 있는 파일만 적는다(손으로 고쳐도 된다). 경로는 game/ 기준.
   item: 장비 아이콘 PNG(투명 배경 사본) · bg: 배경 그림(JPEG 사본). 목록에 있으면 그 그림을 쓰고,
   못 불러오면 SVG · CSS 그림으로 돌아간다. 목록에 없는 파일은 부르지 않는다(콘솔 오류 0).
   주소 끝에 ?probe 를 붙이면 목록과 상관없이 원본(../assets/item/v2 · ../assets/bg)을 불러 본다. */
window.GAME_OVERRIDES = {
  "item": {
    "blazer": "assets/item/v2/item_blazer.png",
    "slacks": "assets/item/v2/item_slacks.png",
    "loafer": "assets/item/v2/item_loafer.png",
    "coat": "assets/item/v2/item_coat.png",
    "silk": "assets/item/v2/item_silk.png",
    "skirt": "assets/item/v2/item_skirt.png",
    "boots": "assets/item/v2/item_boots.png"
  },
  "bg": {
    "town": "assets/bg/bg_town.jpg",
    "stage": "assets/bg/bg_stage.jpg"
  }
};
