"""Convert a DB-IP Country Lite CSV.gz release to an Nginx geo include."""
import argparse
import csv
import gzip
import hashlib
import ipaddress
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("archive", type=Path)
parser.add_argument("destination", type=Path)
parser.add_argument("--sha1", required=True, help="Upstream SHA1SUM for the uncompressed CSV")
args = parser.parse_args()
with gzip.open(args.archive, "rb") as stream:
    if hashlib.file_digest(stream, "sha1").hexdigest() != args.sha1.lower():
        parser.error("CSV does not match the published checksum")
families = {4: [], 6: []}
with gzip.open(args.archive, "rt", encoding="ascii", newline="") as stream:
    for start, end, country in csv.reader(stream):
        if country == "CN":
            first = ipaddress.ip_address(start)
            families[first.version].extend(ipaddress.summarize_address_range(first, ipaddress.ip_address(end)))
if not all(families.values()):
    parser.error("missing IPv4 or IPv6 records")
lines = ["# CN subset derived from DB-IP Country Lite. https://db-ip.com",
         "# CC BY 4.0 https://creativecommons.org/licenses/by/4.0/", "# CSV SHA1 " + args.sha1]
for networks in families.values():
    lines.extend(f"{network} CN;" for network in ipaddress.collapse_addresses(networks))
args.destination.write_text("\n".join(lines) + "\n", encoding="ascii")
