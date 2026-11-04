#!/usr/bin/env python3
"""Verify and unpack only the files required for offline CTranslate2 inference."""
import hashlib
from pathlib import Path
import sys
import zipfile

ROOT=Path(__file__).resolve().parent
ARCHIVE=ROOT/'models/en-es.argosmodel'
EXPECTED='d698d0ef87ad70d5d184b7fa6965905bf4368f09a2bb9ffb165a79bac96af0c4'
FILES=('en_es/sentencepiece.model','en_es/model/model.bin','en_es/model/shared_vocabulary.txt')

def main():
 if len(sys.argv)!=2: raise SystemExit('Usage: extract_translation_model.py OUTPUT_DIRECTORY')
 if hashlib.file_digest(ARCHIVE.open('rb'),'sha256').hexdigest()!=EXPECTED:raise SystemExit('Offline model checksum mismatch')
 target=Path(sys.argv[1]);target.mkdir(parents=True,exist_ok=True)
 with zipfile.ZipFile(ARCHIVE) as z:
  for name in FILES:
   dest=target/name;dest.parent.mkdir(parents=True,exist_ok=True)
   with z.open(name) as source,dest.open('wb') as output:
    import shutil;shutil.copyfileobj(source,output)
 print('Verified and extracted offline English-Spanish model to',target/'en_es')
if __name__=='__main__':main()
