$apiKey = 'freellmapi-dc9a50bf0de00674ca1deaf2175f578b639ea597409cdb15'

$longContent = @"
请总结以下文本并提取关键点：

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

人工智能的历史可以追溯到古代，当时人们就梦想着创造出具有智能的机械装置。现代人工智能的种子由古典哲学家播种，他们试图将人类思维描述为符号的机械操作。这一努力在1940年代发明可编程数字计算机时达到顶峰。

人工智能研究领域于1956年夏天在达特茅斯学院的一次会议上成立，"人工智能"这个术语就是在这次会议上首次提出的。分类模型被广泛应用于各种领域，包括图像识别、自然语言处理、推荐系统等。

近年来，深度学习技术的发展极大地提升了分类模型的性能。Transformer架构和注意力机制的提出，使得模型能够更好地处理长距离依赖关系。大型语言模型的出现更是推动了人工智能领域的快速发展。

1990年代，人工智能研究开始解决现实世界的问题。统计方法和神经网络方法相结合，使人工智能研究更加严谨和科学。1997年IBM的国际象棋计算机"深蓝"击败世界冠军卡斯帕罗夫，证明机器能够在特定认知领域超越人类冠军。

现代软件工程强调模块化设计、设计模式和代码可维护性。SOLID原则是面向对象设计的五个基本原则，包括单一职责原则、开闭原则、里氏替换原则、接口隔离原则和依赖倒置原则。敏捷开发方法论如Scrum和Kanban也被广泛应用于团队协作中。

迁移学习和预训练模型彻底改变了计算机视觉和自然语言处理领域。BERT、GPT及其变体模型在各种任务上创造了新的基准。在特定领域微调预训练模型的能力，使得用相对较少的数据就能实现高准确性成为可能。

综上所述，人工智能和技术发展经历了多个阶段的演进，从早期的规则系统到现代的深度学习方法，每一代技术都在前人的基础上实现了重要的突破。未来的发展趋势将更加注重通用人工智能、可解释性和伦理考量。
"@

$body = @{
    model = "auto"
    messages = @(
        @{
            role = "system"
            content = "You are a helpful assistant that summarizes text and extracts key points in Chinese."
        },
        @{
            role = "user"
            content = $longContent
        }
    )
    max_tokens = 500
}

$jsonBody = $body | ConvertTo-Json -Depth 10 -Compress

Write-Host "Request body length: $($jsonBody.Length) characters" -ForegroundColor Cyan

$response = Invoke-WebRequest -Uri http://localhost:3001/v1/chat/completions -Method POST -ContentType 'application/json' -Headers @{ Authorization = "Bearer $apiKey" } -Body $jsonBody

Write-Host "Response:" -ForegroundColor Green
$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10