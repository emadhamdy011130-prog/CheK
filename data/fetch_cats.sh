#!/bin/bash
# Fetch Egypt products per OFF category to go past the 1000-result search cap.
cd "$(dirname "$0")"
UA="CheKApp/1.0 (dataset seed)"
FIELDS="code,product_name,product_name_ar,product_name_en,brands,quantity,serving_size,categories_tags,categories,labels_tags,image_front_small_url"
CATS="beverages waters dairies cheeses yogurts milks plant-based-beverages snacks biscuits cakes breads breakfast-cereals chocolates candies chips-and-fries sauces condiments canned-foods frozen-foods meats poultry fishes seafood spices herbs oils-and-fats sugars pastas rices flours legumes nuts coffees teas juices sodas energy-drinks baby-foods cleaning-products cosmetics shampoos toothpastes soaps hygiene-products ice-creams sweets jams honeys pickles olives dried-fruits"

for c in $CATS; do
  for p in 1 2 3; do
    f="catq_${c}_${p}.json"
    if [ -f "$f" ] && python3 -c "import json,sys; d=json.load(open('$f')); sys.exit(0 if d.get('products') else 1)" 2>/dev/null; then
      continue
    fi
    got=""
    for a in 1 2 3; do
      curl -s --max-time 35 -A "$UA" "https://world.openfoodfacts.org/api/v2/search?countries_tags_en=egypt&categories_tags_en=$c&fields=$FIELDS&page_size=100&page=$p" -o "$f.tmp"
      if python3 -c "import json,sys; d=json.load(open('$f.tmp')); sys.exit(0 if isinstance(d.get('products'), list) and d.get('products') else 1)" 2>/dev/null; then
        mv "$f.tmp" "$f"; got=ok; break
      fi
      rm -f "$f.tmp"; sleep 6
    done
    if [ -z "$got" ]; then break; fi
    if python3 -c "import json,sys; d=json.load(open('$f')); sys.exit(0 if len(d.get('products',[]))>=100 else 1)" 2>/dev/null; then :; else break; fi
    sleep 2
  done
  echo "done $c"
done
echo CATS_FETCH_DONE
