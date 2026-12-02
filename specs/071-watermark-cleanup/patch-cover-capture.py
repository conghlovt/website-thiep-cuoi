import pathlib
p=pathlib.Path('specs/071-watermark-cleanup/verify.cjs');s=p.read_text();s=s.replace("if(state.photo?.includes('batch071'))", "if(state.photo?.includes('batch071')||['CL01','CL03','CL71','CL84','CL136','CL149','CL151'].includes(row.code))");p.write_text(s)
