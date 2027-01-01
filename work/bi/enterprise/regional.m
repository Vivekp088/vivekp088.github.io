% Run next to monthly.csv from Profit explorer.
t = readtable('monthly.csv', 'TextType','string');
assert(height(t)==1152);
t.net = t.revenue-t.cogs-t.freight-t.overhead;
assert(all(t.net==t.profit));
r = groupsummary(t,'region','sum','net');
disp(r)
bar(categorical(r.region),r.sum_net)
ylabel('Operating profit (USD)')
title('Asteron Supply | Four simulated fiscal years')
