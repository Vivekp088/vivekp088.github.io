% Run beside the original tickets.csv, using MATLAB readtable.
opts = detectImportOptions('tickets.csv');
opts = setvartype(opts,{'Status','OpenedMonth'},'string');
T = readtable('tickets.csv',opts);
T = T(T.Status=="Resolved",:);
train = ismember(string(T.OpenedMonth),["2026-01","2026-02","2026-03","2026-04"]);
X = [ones(height(T),1), T.TargetHours];
beta = X(train,:) \ T.Hours(train);
observed = T.Hours(~train);
estimate = X(~train,:) * beta;
disp(mean(abs(observed-estimate)))
plot([observed(1:24),estimate(1:24)])
legend('Actual','Estimated')
ylabel('Resolution hours')
