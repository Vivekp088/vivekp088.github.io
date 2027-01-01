"""Synchronize explicitly pinned source workspaces; check mode rejects drift."""
import argparse,json,subprocess
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check",action="store_true")
    parser.add_argument("--sources",type=Path,default=ROOT/".sources")
    args=parser.parse_args()
    projects=json.loads((ROOT/"tools/workspace-sources.json").read_text())
    mismatches=[]
    for p in projects:
        checkout=args.sources/p["slug"]
        actual=subprocess.check_output(["git","-C",str(checkout),"rev-parse","HEAD"],text=True).strip()
        if actual!=p["sha"]:
            raise SystemExit(f"{p['slug']}: wrong pinned source commit {actual}")
        pairs=[(checkout/p["dir"]/f,ROOT/p.get("destination","work")/p["slug"]/f) for f in p["files"]]
        if p.get("test"):
            pairs.append((checkout/"tests/site-smoke.cjs",ROOT/"tests"/p["test"]))
        if p.get("accessibility_test"):
            pairs.append((checkout/"tests/accessibility.cjs",ROOT/"tests"/p["accessibility_test"]))
        for src_name,dst_name in p.get("extra_tests",{}).items():
            pairs.append((checkout/"tests"/src_name,ROOT/"tests"/dst_name))
        for src,dst in pairs:
            expected=src.read_bytes()
            if args.check:
                if not dst.exists() or dst.read_bytes()!=expected:
                    mismatches.append(str(dst.relative_to(ROOT)))
            else:
                dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(expected)
        print(f"{p['slug']}: {len(pairs)} files at {actual}")
    if mismatches:
        raise SystemExit("Workspace drift: "+", ".join(mismatches))
    print("Workspace sources match pinned versions." if args.check else "Workspace files synchronized.")

if __name__=="__main__":
    main()
