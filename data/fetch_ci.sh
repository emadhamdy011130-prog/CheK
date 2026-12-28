#!/bin/bash
# Fetch Egyptian products from Open Food Facts for the CI build (best-effort).
cd "$(dirname "$0")"
UA="CheKApp/1.0 (dataset seed)"
FIELDS="code,product_name,product_name_ar,product_name_en,brands,quantity,serving_size,categories_tags,categories,labels_tags,image_front_small_url"
CATS="beverages dairies cheeses yogurts snacks biscuits breads chocolates sauces canned-foods frozen-foods meats poultry fishes spices oils-and-fats pastas rices legumes coffees teas juices baby-foods cleaning-products ice-creams"

is_ok() {
  python3 -c "import json,sys; d=json.load(open('$1')); sys.exit(0 if isinstance(d.get('products'), list) and d.get('products') else 1)" 2>/dev/null
}

# Global list: the public search API serves at most 10 pages (1000 results).
for p in $(seq 1 10); do
  f="off_$p.json"
  is_ok "$f" && continue
  for a in 1 2 3; do
    curl -s --max-time 35 -A "$UA" "https://world.openfoodfacts.org/api/v2/search?countries_tags_en=egypt&fields=$FIELDS&page_size=100&page=$p" -o "$f.tmp"
    if is_ok "$f.tmp"; then mv "$f.tmp" "$f"; break; fi
    rm -f "$f.tmp"; sleep 5
  done
  sleep 1.5
done

# Per-category queries go past the 1000-result cap.
for c in $CATS; do
  for p in 1 2; do
    f="catq_${c}_${p}.json"
    is_ok "$f" && continue
    got=""
    for a in 1 2; do
      curl -s --max-time 35 -A "$UA" "https://world.openfoodfacts.org/api/v2/search?countries_tags_en=egypt&categories_tags_en=$c&fields=$FIELDS&page_size=100&page=$p" -o "$f.tmp"
      if is_ok "$f.tmp"; then mv "$f.tmp" "$f"; got=ok; break; fi
      rm -f "$f.tmp"; sleep 5
    done
    [ -z "$got" ] && break
    python3 -c "import json,sys; d=json.load(open('$f')); sys.exit(0 if len(d.get('products',[]))>=100 else 1)" 2>/dev/null || break
    sleep 1.5
  done
done
echo CI_FETCH_DONE
