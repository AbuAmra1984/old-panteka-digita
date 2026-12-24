"""Make every file on the live hosting readable by the web server.

Files 644, folders 755, inside public_html. Uses FTPS with the same
repository secrets as the upload step.
"""
import ftplib, os, ssl

ROOT = 'domains/oldpantekakaduna.org.ng/public_html'
ftp = ftplib.FTP_TLS(os.environ['FTP_SERVER'], timeout=60, context=ssl.create_default_context())
ftp.login(os.environ['FTP_USERNAME'], os.environ['FTP_PASSWORD'])
ftp.prot_p()
changed = 0

def walk(path):
    global changed
    for name, facts in ftp.mlsd(path, facts=['type', 'unix.mode']):
        if name in ('.', '..'):
            continue
        full = f'{path}/{name}'
        kind = facts.get('type')
        want = '755' if kind == 'dir' else '644'
        if kind in ('dir', 'file'):
            have = facts.get('unix.mode', '')[-3:]
            if have != want:
                ftp.sendcmd(f'SITE CHMOD {want} {full}')
                changed += 1
                print(f'{have or "?"} -> {want}  {full}')
        if kind == 'dir':
            walk(full)

walk(ROOT)
ftp.quit()
print(f'permissions fixed on {changed} item(s)')
